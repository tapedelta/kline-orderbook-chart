// Backend template for the chart's datafeed: HTTP history + WebSocket and SSE realtime, in front of any
// market-data source. Your vendor keys stay here; browsers only see this server.
//
//   npm install && npm start            # http://localhost:8787, ws://localhost:8787/ws
//   PORT=9000 ALLOW_ORIGIN=https://app.example.com npm start
//
// Routes (src/restWebSocket.js and src/sseDatafeed.js speak them):
//   GET /symbols/:symbol   GET /history?symbol=&resolution=&to=&limit=   GET /search?q=   GET /quotes?symbols=a,b
//   GET /stream?symbol=&resolution=   (SSE)       WS /ws   { op: 'subscribe' | 'unsubscribe', symbol, resolution }
import { createServer } from 'node:http'
import { WebSocketServer } from 'ws'
import { createDemoSource } from './demoSource.mjs'
import { resolutionSeconds } from '../src/resolution.js'

const RESOLUTIONS = new Set(['1', '5', '15', '30', '60', '240', '1D', '1W'])
const MAX_LIMIT = 5000

export function startServer({ port = 8787, source = createDemoSource(), allowOrigin = '*' } = {}) {
  // One upstream subscription per symbol + resolution, shared by every client that wants it.
  const feeds = new Map() // key → { off, clients: Set<(bar) => void> }
  function join(symbol, resolution, send) {
    const key = `${symbol}:${resolution}`
    let f = feeds.get(key)
    if (!f) {
      f = { clients: new Set(), off: null }
      const entry = f
      feeds.set(key, f)
      f.off = source.subscribe(symbol, resolution, (bar) => { for (const c of entry.clients) c(bar) })
    }
    f.clients.add(send)
    return () => {
      f.clients.delete(send)
      if (f.clients.size) return
      f.off?.()
      feeds.delete(key)
    }
  }

  const known = (symbol) => source.symbols().find((s) => s.name === symbol)
  const validRes = (r) => RESOLUTIONS.has(r) || (() => { try { return resolutionSeconds(r) > 0 } catch { return false } })()

  const json = (res, code, body) => {
    res.writeHead(code, { 'content-type': 'application/json', 'access-control-allow-origin': allowOrigin, 'cache-control': 'no-store' })
    res.end(JSON.stringify(body))
  }

  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost')
    const q = url.searchParams
    try {
      if (req.method === 'OPTIONS') {
        res.writeHead(204, { 'access-control-allow-origin': allowOrigin, 'access-control-allow-headers': '*' })
        return res.end()
      }
      const sym = /^\/symbols\/([^/]+)$/.exec(url.pathname)
      if (sym) {
        const info = known(decodeURIComponent(sym[1]))
        return info ? json(res, 200, info) : json(res, 404, { error: 'unknown symbol' })
      }
      if (url.pathname === '/search') {
        const term = (q.get('q') || '').toUpperCase()
        return json(res, 200, source.symbols()
          .filter((s) => !term || s.name.includes(term) || (s.description || '').toUpperCase().includes(term))
          .slice(0, 50)
          .map(({ name, description, exchange, type }) => ({ symbol: name, description, exchange, type })))
      }
      if (url.pathname === '/quotes') {
        // Last price and change since the previous daily close, for watchlists.
        const list = (q.get('symbols') || '').split(',').filter(known).slice(0, 100)
        const now = Math.floor(Date.now() / 1000) + 1
        return json(res, 200, await Promise.all(list.map(async (symbol) => {
          const d = await source.history(symbol, '1D', now, 2)
          const last = d.at(-1)?.close
          const prev = d.length > 1 ? d.at(-2).close : d.at(-1)?.open
          return { symbol, last, changePct: prev ? ((last - prev) / prev) * 100 : 0 }
        })))
      }
      if (url.pathname === '/history') {
        const symbol = q.get('symbol'); const resolution = q.get('resolution')
        const to = Number(q.get('to')) || Math.floor(Date.now() / 1000) + 1
        const limit = Math.min(MAX_LIMIT, Math.max(1, Number(q.get('limit')) || 500))
        if (!known(symbol)) return json(res, 404, { error: 'unknown symbol' })
        if (!validRes(resolution)) return json(res, 400, { error: 'unknown resolution' })
        return json(res, 200, await source.history(symbol, resolution, to, limit))
      }
      if (url.pathname === '/stream') {
        const symbol = q.get('symbol'); const resolution = q.get('resolution')
        if (!known(symbol) || !validRes(resolution)) return json(res, 400, { error: 'unknown symbol or resolution' })
        res.writeHead(200, {
          'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive',
          'access-control-allow-origin': allowOrigin, 'x-accel-buffering': 'no',
        })
        res.write('retry: 2000\n\n')
        const leave = join(symbol, resolution, (bar) => res.write(`data: ${JSON.stringify(bar)}\n\n`))
        const ping = setInterval(() => res.write(': ping\n\n'), 15000)
        req.on('close', () => { clearInterval(ping); leave() })
        return
      }
      json(res, 404, { error: 'not found' })
    } catch (e) {
      json(res, 500, { error: String(e?.message || e) })
    }
  })

  const wss = new WebSocketServer({ server, path: '/ws' })
  wss.on('connection', (ws) => {
    const subs = new Map() // key → leave
    ws.on('message', (raw) => {
      let m
      try { m = JSON.parse(raw) } catch { return }
      const key = `${m.symbol}:${m.resolution}`
      if (m.op === 'subscribe' && !subs.has(key) && known(m.symbol) && validRes(m.resolution)) {
        subs.set(key, join(m.symbol, m.resolution, (bar) => {
          if (ws.readyState === ws.OPEN) ws.send(JSON.stringify({ symbol: m.symbol, resolution: m.resolution, bar }))
        }))
      } else if (m.op === 'unsubscribe') {
        subs.get(key)?.()
        subs.delete(key)
      }
    })
    ws.on('close', () => { for (const leave of subs.values()) leave(); subs.clear() })
  })

  return new Promise((resolve) => server.listen(port, () => resolve({
    port: server.address().port,
    feeds,
    wss,
    close: () => new Promise((r) => { wss.clients.forEach((c) => c.terminate()); wss.close(); server.close(() => r()) }),
  })))
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const s = await startServer({ port: Number(process.env.PORT) || 8787, allowOrigin: process.env.ALLOW_ORIGIN || '*' })
  console.log(`datafeed server on http://localhost:${s.port} (ws://localhost:${s.port}/ws)`)
}

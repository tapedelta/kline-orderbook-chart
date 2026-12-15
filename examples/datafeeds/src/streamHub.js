// One WebSocket shared by every chart subscription of a datafeed, with reconnect and resubscribe.
//
//   const hub = createStreamHub({
//     url: 'wss://example.com/stream',
//     key: (symbol, resolution) => `${symbol}:${resolution}`,
//     subscribe: (ws, symbol, resolution) => ws.send(JSON.stringify({ op: 'subscribe', symbol, resolution })),
//     unsubscribe: (ws, symbol, resolution) => ws.send(JSON.stringify({ op: 'unsubscribe', symbol, resolution })),
//     parse: (data) => [{ key: 'BTC:1', bar }],   // zero or more bars per message
//   })
//   const off = hub.add(symbol, resolution, onBar, onReset)
// onReset fires after a reconnect when a bar closed during the outage or it lasted over resetAfterMs.

import { barOpen } from './resolution.js'

const crossedBar = (resolution, fromMs, toMs) => {
  try { return barOpen(fromMs / 1000, resolution) !== barOpen(toMs / 1000, resolution) } catch { return true }
}

/**
 * @typedef {object} StreamHubOptions
 * @property {string | (() => string)} url
 * @property {(symbol: string, resolution: string) => string} [key]
 * @property {(ws: WebSocket, symbol: string, resolution: string) => void} subscribe
 * @property {(ws: WebSocket, symbol: string, resolution: string) => void} [unsubscribe]
 * @property {(data: any) => { key: string, bar: object } | Array<{ key: string, bar: object }> | null} parse
 * @property {{ message: string | (() => string), intervalMs: number } | null} [heartbeat]
 * @property {any} [WebSocketImpl]
 * @property {{ baseMs: number, maxMs: number }} [backoff]
 * @property {number} [resetAfterMs]
 * @property {(status: 'connecting' | 'open' | 'closed') => void} [onStatus]
 */

/** @param {StreamHubOptions} options */
export function createStreamHub({
  url,
  key = (symbol, resolution) => `${symbol}:${resolution}`,
  subscribe,
  unsubscribe,
  parse,
  heartbeat = null, // { message: string | () => string, intervalMs }
  WebSocketImpl = globalThis.WebSocket,
  backoff = { baseMs: 250, maxMs: 8000 },
  resetAfterMs = 5000,
  onStatus = (_status) => {},
}) {
  if (!WebSocketImpl) throw new Error('No WebSocket implementation; pass WebSocketImpl')
  const subs = new Map() // key → { symbol, resolution, listeners: Set<{ onBar, onReset }> }
  let ws = null
  let open = false
  let failures = 0
  let retryTimer = null
  let beatTimer = null
  let downSince = 0
  let closed = false

  const send = (fn, s) => { if (open && fn) fn(ws, s.symbol, s.resolution) }

  function connect() {
    if (closed || ws || subs.size === 0) return
    onStatus('connecting')
    const sock = new WebSocketImpl(typeof url === 'function' ? url() : url)
    ws = sock
    sock.onopen = () => {
      if (ws !== sock) return
      open = true
      failures = 0
      onStatus('open')
      for (const s of subs.values()) send(subscribe, s)
      // A bar that closed while the socket was down never got its final values: reload that chart.
      if (downSince) {
        const long = Date.now() - downSince > resetAfterMs
        for (const s of subs.values()) {
          if (long || crossedBar(s.resolution, downSince, Date.now())) for (const l of s.listeners) l.onReset?.()
        }
      }
      downSince = 0
      if (heartbeat) {
        beatTimer = setInterval(() => {
          if (!open) return
          sock.send(typeof heartbeat.message === 'function' ? heartbeat.message() : heartbeat.message)
        }, heartbeat.intervalMs)
      }
    }
    sock.onmessage = (e) => {
      if (ws !== sock) return
      let rows
      try { rows = parse(e.data) } catch { return }
      if (!rows) return
      for (const r of Array.isArray(rows) ? rows : [rows]) {
        const s = subs.get(r.key)
        if (s) for (const l of s.listeners) l.onBar(r.bar)
      }
    }
    sock.onclose = () => {
      if (ws !== sock) return
      ws = null
      open = false
      clearInterval(beatTimer)
      beatTimer = null
      if (!downSince) downSince = Date.now()
      onStatus('closed')
      scheduleReconnect()
    }
    sock.onerror = () => { try { sock.close() } catch { /* already closing */ } }
  }

  function scheduleReconnect() {
    if (closed || retryTimer || subs.size === 0) return
    const base = Math.min(backoff.baseMs * 2 ** failures, backoff.maxMs)
    const delay = base + base * (Math.random() * 0.6 - 0.3)
    failures++
    retryTimer = setTimeout(() => { retryTimer = null; connect() }, delay)
  }

  function add(symbol, resolution, onBar, onReset) {
    const k = key(symbol, resolution)
    let s = subs.get(k)
    const first = !s
    if (first) {
      s = { symbol, resolution, listeners: new Set() }
      subs.set(k, s)
    }
    const listener = { onBar, onReset }
    s.listeners.add(listener)
    if (first) { if (ws) send(subscribe, s); else connect() }
    return () => {
      if (!s.listeners.delete(listener) || s.listeners.size) return
      subs.delete(k)
      send(unsubscribe, s)
      if (subs.size === 0) shutdown(false)
    }
  }

  function shutdown(final = true) {
    closed = final
    clearTimeout(retryTimer)
    retryTimer = null
    clearInterval(beatTimer)
    beatTimer = null
    const sock = ws
    ws = null
    open = false
    downSince = 0
    if (sock) { sock.onclose = null; try { sock.close() } catch { /* already closed */ } }
    if (final) subs.clear()
  }

  return {
    add,
    destroy: () => shutdown(true),
    get size() { return subs.size },
    get connected() { return open },
  }
}

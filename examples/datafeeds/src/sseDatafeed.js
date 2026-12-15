// Datafeed with history over HTTP and realtime bars over Server-Sent Events: one-way streams through
// proxies and CDNs that block WebSockets. Same HTTP routes as restWebSocket.js; the stream is
//
//   GET {baseUrl}/stream?symbol=&resolution=   (text/event-stream)  data: { "time", "open", … }
//
// One EventSource per symbol + resolution, shared by every chart that shows it. The browser reconnects
// an EventSource by itself; a reconnect after a gap asks the chart to reload it.
import { createDatafeed } from './createDatafeed.js'

export function sseDatafeed({
  baseUrl,
  resolutions = ['1', '5', '15', '60', '240', '1D'],
  headers = {},
  maxBarsPerRequest = 1000,
  EventSourceImpl = globalThis.EventSource,
  resetAfterMs = 5000,
}) {
  if (!EventSourceImpl) throw new Error('No EventSource implementation; pass EventSourceImpl')
  const get = async (path, signal) => {
    const res = await fetch(`${baseUrl}${path}`, { headers, signal })
    if (!res.ok) throw new Error(`${res.status} ${res.statusText} (${path})`)
    return res.json()
  }
  const sources = new Map() // key → { es, listeners: Set, downSince }

  function stream(symbol, resolution, onBar, onReset) {
    const key = `${symbol}:${resolution}`
    let s = sources.get(key)
    if (!s) {
      const es = new EventSourceImpl(`${baseUrl}/stream?symbol=${encodeURIComponent(symbol)}&resolution=${encodeURIComponent(resolution)}`)
      s = { es, listeners: new Set(), downSince: 0 }
      const entry = s
      es.onmessage = (e) => {
        let bar
        try { bar = JSON.parse(e.data) } catch { return }
        for (const l of entry.listeners) l.onBar(bar)
      }
      es.onerror = () => { if (!entry.downSince) entry.downSince = Date.now() }
      es.onopen = () => {
        if (entry.downSince && Date.now() - entry.downSince > resetAfterMs) {
          for (const l of entry.listeners) l.onReset?.()
        }
        entry.downSince = 0
      }
      sources.set(key, s)
    }
    const listener = { onBar, onReset }
    s.listeners.add(listener)
    return () => {
      s.listeners.delete(listener)
      if (s.listeners.size) return
      s.es.close()
      sources.delete(key)
    }
  }

  const datafeed = createDatafeed({
    resolutions,
    maxBarsPerRequest,
    symbolInfo: (symbol) => get(`/symbols/${encodeURIComponent(symbol)}`),
    history: ({ symbol, resolution, to, limit, signal }) =>
      get(`/history?symbol=${encodeURIComponent(symbol)}&resolution=${encodeURIComponent(resolution)}&to=${to}&limit=${limit}`, signal),
    search: (q) => get(`/search?q=${encodeURIComponent(q || '')}`),
    stream,
  })
  return {
    ...datafeed,
    destroy() {
      for (const s of sources.values()) s.es.close()
      sources.clear()
    },
  }
}

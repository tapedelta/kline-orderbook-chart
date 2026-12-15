// Datafeed for a backend that serves history over HTTP and realtime bars over a WebSocket.
// Speaks the protocol of ../server (change the four marked functions for another backend).
//
//   GET  {baseUrl}/symbols/{symbol}                         → symbol info
//   GET  {baseUrl}/history?symbol=&resolution=&to=&limit=   → [{ time, open, high, low, close, volume, buyVolume? }]
//   GET  {baseUrl}/search?q=                                → [{ symbol, description, exchange, type }]
//   WS   {wsUrl}  → { op: 'subscribe' | 'unsubscribe', symbol, resolution }
//              ←  { symbol, resolution, bar }
import { createDatafeed } from './createDatafeed.js'
import { createStreamHub } from './streamHub.js'

/**
 * @param {{ baseUrl: string, wsUrl?: string, resolutions?: string[], headers?: Record<string, string>,
 *   maxBarsPerRequest?: number, WebSocketImpl?: any, onStatus?: (status: string) => void, resetAfterMs?: number }} options
 */
export function restWebSocketDatafeed({
  baseUrl,
  wsUrl,
  resolutions = ['1', '5', '15', '60', '240', '1D'],
  headers = {},
  maxBarsPerRequest = 1000,
  WebSocketImpl,
  onStatus,
  resetAfterMs,
}) {
  const get = async (path, signal) => {
    const res = await fetch(`${baseUrl}${path}`, { headers, signal })
    if (!res.ok) throw new Error(`${res.status} ${res.statusText} (${path})`)
    return res.json()
  }
  const hub = wsUrl && createStreamHub({
    url: wsUrl,
    WebSocketImpl,
    onStatus,
    ...(resetAfterMs !== undefined ? { resetAfterMs } : {}),
    // 1. Subscribe / unsubscribe message.
    subscribe: (ws, symbol, resolution) => ws.send(JSON.stringify({ op: 'subscribe', symbol, resolution })),
    unsubscribe: (ws, symbol, resolution) => ws.send(JSON.stringify({ op: 'unsubscribe', symbol, resolution })),
    // 2. Incoming message → bars.
    parse: (data) => {
      const m = JSON.parse(data)
      return m?.bar ? { key: `${m.symbol}:${m.resolution}`, bar: m.bar } : null
    },
  })

  const datafeed = createDatafeed({
    resolutions,
    maxBarsPerRequest,
    // 3. Symbol info.
    symbolInfo: (symbol) => get(`/symbols/${encodeURIComponent(symbol)}`),
    // 4. History page.
    history: ({ symbol, resolution, to, limit, signal }) =>
      get(`/history?symbol=${encodeURIComponent(symbol)}&resolution=${encodeURIComponent(resolution)}&to=${to}&limit=${limit}`, signal),
    search: (q) => get(`/search?q=${encodeURIComponent(q || '')}`),
    stream: hub ? (symbol, resolution, onBar, onReset) => hub.add(symbol, resolution, onBar, onReset) : null,
  })
  return { ...datafeed, destroy: () => hub?.destroy() }
}

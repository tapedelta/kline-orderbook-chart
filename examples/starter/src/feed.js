// Where the bars come from. Everything else in the starter talks to this file only.
//
//   - No env: the public sample in ./datafeed.js (runs with no backend; replace it for production).
//   - VITE_DATAFEED_URL=http://localhost:8787: your backend, through the adapter kit in
//     ../../datafeeds (start the template with `cd ../datafeeds/server && npm start`).
import { createSampleDatafeed, tickers as sampleTickers, RESOLUTIONS as SAMPLE_RESOLUTIONS, resolutionLabel } from './datafeed.js'
import { restWebSocketDatafeed } from '../../datafeeds/src/restWebSocket.js'

const BASE = import.meta.env?.VITE_DATAFEED_URL || ''
const WS = import.meta.env?.VITE_DATAFEED_WS || (BASE ? `${BASE.replace(/^http/, 'ws')}/ws` : '')

export const usingBackend = !!BASE
export { resolutionLabel }

const BACKEND_RESOLUTIONS = ['1', '5', '15', '30', '60', '240', '1D', '1W']
export const RESOLUTIONS = usingBackend ? BACKEND_RESOLUTIONS : SAMPLE_RESOLUTIONS

/** One datafeed per chart cell; destroy it with the cell. */
export function createFeed() {
  if (!usingBackend) return createSampleDatafeed()
  return restWebSocketDatafeed({ baseUrl: BASE, wsUrl: WS, resolutions: BACKEND_RESOLUTIONS })
}

/** Symbols a fresh workspace opens with. */
export async function defaultSymbols() {
  if (!usingBackend) return ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT']
  try {
    const rows = await (await fetch(`${BASE}/search?q=`)).json()
    return rows.map((r) => r.symbol).slice(0, 5)
  } catch {
    return []
  }
}

/** Last price and change for the watchlist: `[{ symbol, last, changePct }]`. */
export async function tickers(list) {
  if (!list.length) return []
  if (!usingBackend) return sampleTickers(list)
  const res = await fetch(`${BASE}/quotes?symbols=${encodeURIComponent(list.join(','))}`)
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  return res.json()
}

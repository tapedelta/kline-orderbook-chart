// A sample datafeed, so the starter runs with no backend of yours. REPLACE IT: point
// `resolveSymbol`, `getBars`, `subscribeBars` and `searchSymbols` at your own data.
// The chart never fetches anything itself — every bar here comes from this file.
//
// The shape is the `Datafeed` interface of the package; `createDatafeedController` drives it
// (symbol and resolution switching, paging on scroll, realtime bars, resync after a hidden tab).

const REST = 'https://api.binance.com/api/v3'
const WS = 'wss://stream.binance.com:9443/ws'

/** Chart resolution → the venue's own interval name. */
const INTERVAL = {
  1: '1m', 3: '3m', 5: '5m', 15: '15m', 30: '30m',
  60: '1h', 120: '2h', 240: '4h', 360: '6h', 720: '12h',
  '1D': '1d', '3D': '3d', '1W': '1w', '1M': '1M',
}
export const RESOLUTIONS = Object.keys(INTERVAL)

const LABEL = { 60: '1h', 120: '2h', 240: '4h', 360: '6h', 720: '12h' }
export const resolutionLabel = r => LABEL[r] || (/^\d+$/.test(r) ? `${r}m` : String(r))

const json = async (url) => {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  return res.json()
}

let symbols = null
/** The venue's instrument list, once per page. */
async function instruments() {
  if (symbols) return symbols
  const info = await json(`${REST}/exchangeInfo?permissions=SPOT`)
  symbols = (info.symbols || [])
    .filter(s => s.status === 'TRADING')
    .map((s) => {
      const tick = Number(s.filters?.find(f => f.filterType === 'PRICE_FILTER')?.tickSize) || 0.01
      return {
        symbol: s.symbol,
        full_name: s.symbol,
        description: `${s.baseAsset} / ${s.quoteAsset}`,
        exchange: 'Sample',
        type: 'spot',
        tickSize: tick,
        pricePrecision: Math.max(0, Math.round(-Math.log10(tick))),
      }
    })
  return symbols
}

export function createSampleDatafeed() {
  const sockets = new Map()

  return {
    onReady(cb) {
      // Called once. `supported_resolutions` fills the chart's timeframe list.
      const config = {
        supported_resolutions: RESOLUTIONS,
        supports_search: true,
        supports_marks: false,
        supports_time: true,
      }
      setTimeout(() => cb(config), 0)
    },

    async searchSymbols(query) {
      const q = String(query || '').trim().toUpperCase()
      const list = await instruments()
      const hit = q ? list.filter(s => s.symbol.includes(q)) : list.filter(s => s.symbol.endsWith('USDT'))
      return hit.slice(0, 50).map(s => ({
        symbol: s.symbol,
        full_name: s.symbol,
        description: s.description,
        exchange: s.exchange,
        type: s.type,
      }))
    },

    async resolveSymbol(symbol) {
      const list = await instruments()
      const found = list.find(s => s.symbol === String(symbol).toUpperCase())
      if (!found) throw new Error(`Unknown symbol ${symbol}`)
      return {
        name: found.symbol,
        ticker: found.symbol,
        description: found.description,
        exchange: found.exchange,
        type: found.type,
        session: '24x7',
        timezone: 'Etc/UTC',
        tickSize: found.tickSize,
        pricePrecision: found.pricePrecision,
        has_intraday: true,
        supported_resolutions: RESOLUTIONS,
      }
    },

    async getBars(symbolInfo, resolution, period) {
      const interval = INTERVAL[resolution] || '1h'
      const limit = Math.min(1000, Math.max(10, period.countBack || 500))
      const url = `${REST}/klines?symbol=${symbolInfo.ticker}&interval=${interval}`
        + `&endTime=${Math.floor(period.to * 1000)}&limit=${limit}`
      const rows = await json(url)
      const bars = rows.map(r => ({
        time: Math.floor(r[0] / 1000),
        open: +r[1],
        high: +r[2],
        low: +r[3],
        close: +r[4],
        volume: +r[5],
        // Order-flow indicators (delta, CVD) read this when the venue publishes the split.
        buyVolume: +r[9],
      })).filter(b => b.time >= period.from)
      return { bars, noData: bars.length === 0 }
    },

    subscribeBars(symbolInfo, resolution, onTick, uid) {
      const stream = `${symbolInfo.ticker.toLowerCase()}@kline_${INTERVAL[resolution] || '1h'}`
      const ws = new WebSocket(`${WS}/${stream}`)
      ws.onmessage = (e) => {
        const k = JSON.parse(e.data)?.k
        if (!k) return
        onTick({
          time: Math.floor(k.t / 1000),
          open: +k.o,
          high: +k.h,
          low: +k.l,
          close: +k.c,
          volume: +k.v,
          buyVolume: +k.V,
        })
      }
      sockets.set(uid, ws)
    },

    unsubscribeBars(uid) {
      sockets.get(uid)?.close()
      sockets.delete(uid)
    },

    getServerTime(cb) { cb(Math.floor(Date.now() / 1000)) },

    /** Closes every stream; the chart cell calls it on teardown. */
    destroy() {
      for (const ws of sockets.values()) ws.close()
      sockets.clear()
    },
  }
}

/** Last price and 24 h change for the watchlist, in one request. */
export async function tickers(list) {
  if (!list.length) return []
  const url = `${REST}/ticker/24hr?symbols=${encodeURIComponent(JSON.stringify(list))}`
  const rows = await json(url)
  return rows.map(r => ({
    symbol: r.symbol,
    last: +r.lastPrice,
    changePct: +r.priceChangePercent,
  }))
}

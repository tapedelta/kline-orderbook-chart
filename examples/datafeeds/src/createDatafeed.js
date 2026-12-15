// Builds a `Datafeed` for createDatafeedController from three functions you own: symbol info, a history
// request and (optionally) a realtime stream. Every adapter in this folder is a thin layer over it.
//
//   const datafeed = createDatafeed({
//     resolutions: ['1', '5', '15', '60', '1D'],
//     symbolInfo: async (symbol) => ({ name: symbol, tickSize: 0.25, session: '24x7' }),
//     history: async ({ symbol, resolution, from, to, limit, signal }) => bars,  // oldest first, ≤ limit
//     maxBarsPerRequest: 1000,                                                  // your API's page size
//     stream: (symbol, resolution, onBar, onReset) => unsubscribeFn,            // optional
//     search: async (query) => [{ symbol, description, exchange, type }],      // optional
//   })
import { resolutionSeconds, toSeconds } from './resolution.js'

const finite = (b) => [b.open, b.high, b.low, b.close].every(Number.isFinite)

/** Sorted, de-duplicated (last wins), finite bars in Unix seconds. */
export function cleanBars(bars) {
  const byTime = new Map()
  for (const b of bars || []) {
    if (!b || !finite(b)) continue
    byTime.set(toSeconds(b.time), { ...b, time: toSeconds(b.time) })
  }
  return [...byTime.values()].sort((a, b) => a.time - b.time)
}

/**
 * @typedef {{ time: number, open: number, high: number, low: number, close: number, volume?: number, buyVolume?: number }} Bar
 * @typedef {object} CreateDatafeedOptions
 * @property {string[]} resolutions
 * @property {(symbol: string) => Promise<object | null> | object | null} symbolInfo
 * @property {(req: { symbol: string, info: object, resolution: string, from: number, to: number, limit: number, signal?: AbortSignal }) => Promise<Bar[]> | Bar[]} history
 * @property {number} [maxBarsPerRequest]
 * @property {number} [maxPagesPerRequest]
 * @property {((symbol: string, resolution: string, onBar: (bar: Bar) => void, onReset?: () => void) => () => void) | null} [stream]
 * @property {((query: string, exchange?: string, type?: string) => Promise<object[]>) | null} [search]
 * @property {(() => Promise<number> | number) | null} [serverTime]
 * @property {object[]} [exchanges]
 * @property {object[]} [symbolTypes]
 */

/** @param {CreateDatafeedOptions} options */
export function createDatafeed({
  resolutions,
  symbolInfo,
  history,
  maxBarsPerRequest = 1000,
  maxPagesPerRequest = 5,
  stream = null,
  search = null,
  serverTime = null,
  exchanges = [],
  symbolTypes = [],
}) {
  if (!Array.isArray(resolutions) || !resolutions.length) throw new Error('createDatafeed: resolutions required')
  if (typeof symbolInfo !== 'function' || typeof history !== 'function') {
    throw new Error('createDatafeed: symbolInfo and history are required functions')
  }
  const streams = new Map() // uid → unsubscribe

  return {
    onReady(cb) {
      const config = {
        supportedResolutions: resolutions,
        exchanges,
        symbolTypes,
        supportsSearch: !!search,
        supportsTime: !!serverTime,
      }
      setTimeout(() => cb(config), 0)
    },

    async resolveSymbol(symbol) {
      const info = await symbolInfo(symbol)
      if (!info) throw new Error(`Unknown symbol ${symbol}`)
      return { timezone: 'Etc/UTC', session: '24x7', supportedResolutions: resolutions, ...info, name: info.name || symbol }
    },

    // The controller asks for `countBack` bars ending at `to`. An API with a smaller page size is
    // paged backwards here, so the chart gets one answer.
    async getBars(info, resolution, period) {
      const { from, to, countBack, signal } = period
      const want = Math.max(1, countBack || Math.ceil((to - from) / resolutionSeconds(resolution)))
      const out = []
      let end = to
      for (let page = 0; page < maxPagesPerRequest && out.length < want; page++) {
        const limit = Math.min(maxBarsPerRequest, want - out.length)
        const start = end - limit * resolutionSeconds(resolution)
        const rows = cleanBars(await history({ symbol: info.name, info, resolution, from: start, to: end, limit, signal }))
          .filter((b) => b.time < end)
        if (!rows.length) break
        out.unshift(...rows)
        end = rows[0].time
        if (rows.length < limit) break
      }
      const bars = cleanBars(out).slice(-want)
      return { bars, noData: bars.length === 0 }
    },

    subscribeBars(info, resolution, onTick, uid, onResetCache) {
      if (!stream) return
      const off = stream(info.name, resolution, (bar) => {
        if (bar && finite(bar)) onTick({ ...bar, time: toSeconds(bar.time) })
      }, onResetCache)
      streams.set(uid, off)
    },

    unsubscribeBars(uid) {
      streams.get(uid)?.()
      streams.delete(uid)
    },

    ...(serverTime ? {
      /** @param {(time: number) => void} cb */
      async getServerTime(cb) { const t = await serverTime(); cb?.(t); return t },
    } : {}),
    ...(search ? { async searchSymbols(query, exchange, type, onResult) {
      const rows = await search(query, exchange, type)
      onResult?.(rows)
      return rows
    } } : {}),
  }
}

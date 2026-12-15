// Datafeed over a CSV or JSON file of bars: backtests, research, a demo with no backend.
// Bars of one resolution are loaded once; coarser resolutions are built from them.
//
//   fileDatafeed({ url: '/data/es-1m.csv', symbol: 'ES', resolution: '1', tickSize: 0.25 })
//   fileDatafeed({ bars: [{ time, open, high, low, close, volume }], symbol: 'ES', resolution: '1' })
//
// CSV: a header row naming the columns (time, open, high, low, close, volume, buyVolume; `date` / `timestamp`
// also work). Time is Unix seconds, milliseconds, or an ISO date.
import { createDatafeed, cleanBars } from './createDatafeed.js'
import { barOpen, resolutionSeconds } from './resolution.js'

const ALIASES = { date: 'time', timestamp: 'time', datetime: 'time', o: 'open', h: 'high', l: 'low', c: 'close', v: 'volume', vol: 'volume', buy_volume: 'buyVolume', buyvolume: 'buyVolume' }
function parseTime(v) {
  const n = Number(v)
  if (Number.isFinite(n)) return n
  const ms = Date.parse(v)
  return Number.isFinite(ms) ? ms / 1000 : NaN
}

/** CSV text → bars. */
export function parseCsv(text) {
  const lines = String(text).split(/\r?\n/).filter((l) => l.trim())
  if (lines.length < 2) return []
  const sep = lines[0].includes(';') && !lines[0].includes(',') ? ';' : ','
  const cols = lines[0].split(sep).map((h) => {
    const k = h.trim().replace(/^"|"$/g, '').toLowerCase()
    return ALIASES[k] || k
  })
  const at = (name) => cols.indexOf(name)
  const idx = { time: at('time'), open: at('open'), high: at('high'), low: at('low'), close: at('close'), volume: at('volume'), buyVolume: at('buyVolume') }
  if ([idx.time, idx.open, idx.high, idx.low, idx.close].some((i) => i < 0)) {
    throw new Error('CSV needs time, open, high, low and close columns')
  }
  return lines.slice(1).map((line) => {
    const f = line.split(sep)
    const bar = { time: parseTime(f[idx.time]), open: +f[idx.open], high: +f[idx.high], low: +f[idx.low], close: +f[idx.close] }
    if (idx.volume >= 0) bar.volume = +f[idx.volume]
    if (idx.buyVolume >= 0 && f[idx.buyVolume] !== '') bar.buyVolume = +f[idx.buyVolume]
    return bar
  })
}

/** Bars of the base resolution → bars of a coarser one. */
export function aggregate(bars, resolution) {
  const out = []
  let cur = null
  for (const b of bars) {
    const t = barOpen(b.time, resolution)
    if (!cur || cur.time !== t) {
      cur = { time: t, open: b.open, high: b.high, low: b.low, close: b.close }
      if (b.volume !== undefined) cur.volume = 0
      if (b.buyVolume !== undefined) cur.buyVolume = 0
      out.push(cur)
    }
    cur.high = Math.max(cur.high, b.high)
    cur.low = Math.min(cur.low, b.low)
    cur.close = b.close
    if (cur.volume !== undefined) cur.volume += b.volume || 0
    if (cur.buyVolume !== undefined) cur.buyVolume += b.buyVolume || 0
  }
  return out
}

export function fileDatafeed({
  url,
  csv,
  bars,
  symbol,
  resolution = '1',
  resolutions,
  tickSize = 0.01,
  timezone = 'Etc/UTC',
  session = '24x7',
  description = '',
}) {
  const base = resolutionSeconds(resolution)
  let loading = null
  const cache = new Map() // resolution → bars

  async function load() {
    if (bars) return cleanBars(bars)
    if (csv) return cleanBars(parseCsv(csv))
    const res = await fetch(url)
    if (!res.ok) throw new Error(`${res.status} ${res.statusText} (${url})`)
    const text = await res.text()
    return cleanBars(/^\s*[[{]/.test(text) ? JSON.parse(text) : parseCsv(text))
  }

  async function barsFor(r) {
    if (!loading) loading = load().then((b) => { cache.set(String(resolution), b); return b })
    const all = await loading
    const k = String(r)
    if (!cache.has(k)) cache.set(k, aggregate(all, r))
    return cache.get(k)
  }

  const supported = resolutions || ['1', '5', '15', '30', '60', '240', '1D', '1W']
    .filter((r) => resolutionSeconds(r) >= base && resolutionSeconds(r) % base === 0)

  return createDatafeed({
    resolutions: [...new Set([String(resolution), ...supported])],
    maxBarsPerRequest: 100000,
    symbolInfo: async (s) => (s === symbol ? { name: symbol, description, tickSize, timezone, session } : null),
    history: async ({ resolution: r, to, limit }) => {
      const list = await barsFor(r)
      let hi = list.length
      while (hi > 0 && list[hi - 1].time >= to) hi--
      return list.slice(Math.max(0, hi - limit), hi)
    },
  })
}

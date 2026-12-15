// A market-data source for server.mjs. REPLACE IT with your upstream (a vendor API, your database, a
// broker gateway). Keys and credentials stay on the server; the browser only talks to server.mjs.
//
// A source answers three things:
//   symbols()                                  → [{ name, description, exchange, type, tickSize, session, timezone }]
//   history(symbol, resolution, to, limit)     → bars before `to` (Unix seconds), oldest first, at most `limit`
//   subscribe(symbol, resolution, onBar)       → unsubscribe; onBar(bar) for the forming bar and each new bar
//
// This one makes up a deterministic random walk, so every request for the same bar returns the same bar.
import { barOpen, resolutionSeconds } from '../src/resolution.js'

const SYMBOLS = [
  { name: 'DEMO-ES', description: 'Demo index future', exchange: 'Demo', type: 'futures', tickSize: 0.25, start: 5000 },
  { name: 'DEMO-NQ', description: 'Demo tech index future', exchange: 'Demo', type: 'futures', tickSize: 0.25, start: 17500 },
  { name: 'DEMO-CL', description: 'Demo crude oil future', exchange: 'Demo', type: 'futures', tickSize: 0.01, start: 75 },
]

function rand(seed) {
  let x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

/** Base bar of `step` seconds at `t`: open is the previous close, so the walk is continuous. */
function baseBar(sym, t, step) {
  const i = Math.floor(t / step)
  const move = (k) => (rand(k * 12.9898 + sym.start) - 0.5) * sym.start * 0.0012
  // The level drifts slowly with time so far-apart bars still sit near `start`.
  const level = sym.start * (1 + 0.02 * Math.sin((i * step) / 86400))
  const open = level + move(i - 1)
  const close = level + move(i)
  const wick = Math.abs(move(i + 0.5)) * 0.6
  const round = (p) => Math.round(p / sym.tickSize) * sym.tickSize
  const volume = Math.round(200 + rand(i * 3.1 + sym.start) * 800)
  return {
    time: t,
    open: round(open),
    high: round(Math.max(open, close) + wick),
    low: round(Math.min(open, close) - wick),
    close: round(close),
    volume,
    buyVolume: Math.round(volume * (close >= open ? 0.6 : 0.4)),
  }
}

// Coarse bars are built from coarse base bars, so a weekly page stays cheap.
const baseStep = (len) => (len <= 3600 ? 60 : len <= 86400 ? 3600 : 86400)

function barAt(sym, resolution, open) {
  const len = resolutionSeconds(resolution)
  const step = baseStep(len)
  const now = Math.floor(Date.now() / 1000)
  let bar = null
  for (let t = open; t < Math.min(open + len, now + step); t += step) {
    const m = baseBar(sym, t, step)
    if (!bar) bar = { ...m, time: open, volume: 0, buyVolume: 0 }
    bar.high = Math.max(bar.high, m.high)
    bar.low = Math.min(bar.low, m.low)
    bar.close = m.close
    bar.volume += m.volume
    bar.buyVolume += m.buyVolume
  }
  return bar
}

export function createDemoSource() {
  const find = (name) => SYMBOLS.find((s) => s.name === name)
  return {
    symbols: () => SYMBOLS.map(({ start, ...s }) => ({ ...s, session: '24x7', timezone: 'Etc/UTC' })),

    history(symbol, resolution, to, limit) {
      const sym = find(symbol)
      if (!sym) return []
      const last = barOpen(Math.min(to - 1, Math.floor(Date.now() / 1000)), resolution)
      const out = []
      for (let t = last, n = 0; n < Math.min(limit, 5000); n++, t = barOpen(t - 1, resolution)) {
        out.push(barAt(sym, resolution, t))
      }
      return out.reverse()
    },

    subscribe(symbol, resolution, onBar) {
      const sym = find(symbol)
      if (!sym) return () => {}
      const timer = setInterval(() => {
        const now = Math.floor(Date.now() / 1000)
        const bar = barAt(sym, resolution, barOpen(now, resolution))
        // Wiggle the forming bar's close within its range so the chart visibly moves every second.
        const wiggle = Math.round(((rand(now) - 0.5) * (bar.high - bar.low)) / sym.tickSize) * sym.tickSize
        bar.close = Math.min(bar.high, Math.max(bar.low, bar.close + wiggle))
        onBar(bar)
      }, 1000)
      return () => clearInterval(timer)
    },
  }
}

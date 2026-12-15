// Everything the user sets, in localStorage: the grid, each cell's symbol and timeframe,
// the saved layouts and the watchlist. `saveChartState()` / `loadChartState()` do the chart
// half — style, indicators, panes, drawings — so this file only keeps what is around it.
//
// The stored object carries a schema version. Anything unreadable or of the wrong shape is
// dropped on load instead of breaking the app; an older version is migrated.

const KEY = 'kline-starter'
const LEGACY_KEYS = ['kline-starter.v1']
const VERSION = 2
const GRIDS = [1, 2, 4]

const isObj = v => v && typeof v === 'object' && !Array.isArray(v)
const str = v => (typeof v === 'string' && v.length < 64 ? v : undefined)

function cleanCell(c) {
  if (!isObj(c)) return {}
  return { symbol: str(c.symbol), resolution: str(c.resolution), chart: isObj(c.chart) ? c.chart : undefined }
}

/** Any stored value → a valid state. */
export function sanitize(raw) {
  const s = isObj(raw) ? raw : {}
  const cells = {}
  if (isObj(s.cells)) for (const [i, c] of Object.entries(s.cells)) if (/^[0-3]$/.test(i)) cells[i] = cleanCell(c)
  const layouts = {}
  if (isObj(s.layouts)) {
    for (const [name, l] of Object.entries(s.layouts)) {
      if (!isObj(l) || !Array.isArray(l.cells)) continue
      layouts[name.slice(0, 60)] = { savedAt: str(l.savedAt), grid: GRIDS.includes(l.grid) ? l.grid : 1, cells: l.cells.slice(0, 4).map(cleanCell) }
    }
  }
  return {
    v: VERSION,
    grid: GRIDS.includes(s.grid) ? s.grid : 1,
    cells,
    layouts,
    watchlist: Array.isArray(s.watchlist) ? s.watchlist.map(str).filter(Boolean).slice(0, 200) : undefined,
    recent: Array.isArray(s.recent) ? s.recent.map(str).filter(Boolean).slice(0, 12) : [],
    theme: /** @type {'dark' | 'light'} */ (s.theme === 'light' ? 'light' : 'dark'),
  }
}

function read() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return sanitize(JSON.parse(raw))
    // Version 1 lived under its own key with the same fields.
    for (const k of LEGACY_KEYS) {
      const old = localStorage.getItem(k)
      if (old) { localStorage.removeItem(k); return sanitize(JSON.parse(old)) }
    }
  } catch { /* unreadable: start clean */ }
  return sanitize({})
}

let state = read()
let timer = null
/** @type {(e: unknown) => void} */
let onWriteError = () => {}

// Writes are batched: a drag on the chart can change the state many times a second.
function write() {
  clearTimeout(timer)
  timer = setTimeout(flush, 250)
}
function flush() {
  clearTimeout(timer)
  timer = null
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch (e) {
    // Quota full or storage disabled (private mode): keep working in memory and say so once.
    onWriteError(e)
    onWriteError = () => {}
  }
}
addEventListener('pagehide', flush)

export const store = {
  /** `1 | 2 | 4` chart cells. */
  grid: () => state.grid,
  setGrid(n) { state.grid = GRIDS.includes(n) ? n : 1; write() },

  /** Per cell: `{ symbol, resolution, chart }`, `chart` is a ChartState blob. */
  cell: i => state.cells[i] || {},
  setCell(i, patch) {
    state.cells[i] = cleanCell({ ...state.cells[i], ...patch })
    write()
  },

  watchlist: () => state.watchlist,
  setWatchlist(list) { state.watchlist = list.slice(0, 200); write() },

  recent: () => state.recent,
  noteSymbol(symbol) {
    state.recent = [symbol, ...state.recent.filter(s => s !== symbol)].slice(0, 12)
    write()
  },

  /** Named layouts: the whole workspace (grid + every cell). */
  layouts: () => state.layouts,
  saveLayout(name, snapshot) {
    state.layouts = { ...state.layouts, [name]: { savedAt: new Date().toISOString(), ...snapshot } }
    write()
  },
  deleteLayout(name) {
    const next = { ...state.layouts }
    delete next[name]
    state.layouts = next
    write()
  },

  /** @returns {'dark' | 'light'} */
  theme: () => state.theme,
  setTheme(name) { state.theme = name === 'light' ? 'light' : 'dark'; write() },

  /** Called once when the browser refuses to store (quota, private mode). */
  onWriteError(fn) { onWriteError = fn },
  flush,
  reset() { state = sanitize({}); flush() },
}

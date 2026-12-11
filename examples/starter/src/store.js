// Everything the user sets, in localStorage: the grid, each cell's symbol and timeframe,
// the saved layouts and the watchlist. `saveChartState()` / `loadChartState()` do the chart
// half — style, indicators, panes, drawings — so this file only keeps what is around it.

const KEY = 'kline-starter.v1'

const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch { return {} }
}
let state = read()
const write = () => { try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* private mode */ } }

export const store = {
  /** `1 | 2 | 4` chart cells. */
  grid: () => state.grid || 1,
  setGrid(n) { state.grid = n; write() },

  /** Per cell: `{ symbol, resolution, chart }` — `chart` is a ChartState blob. */
  cell: i => state.cells?.[i] || {},
  setCell(i, patch) {
    state.cells = state.cells || {}
    state.cells[i] = { ...state.cells[i], ...patch }
    write()
  },

  watchlist: () => state.watchlist,
  setWatchlist(list) { state.watchlist = list; write() },

  recent: () => state.recent || [],
  noteSymbol(symbol) {
    const next = [symbol, ...(state.recent || []).filter(s => s !== symbol)].slice(0, 12)
    state.recent = next
    write()
  },

  /** Named layouts: the whole workspace (grid + every cell). */
  layouts: () => state.layouts || {},
  saveLayout(name, snapshot) {
    state.layouts = { ...(state.layouts || {}), [name]: { savedAt: new Date().toISOString(), ...snapshot } }
    write()
  },
  deleteLayout(name) {
    const next = { ...(state.layouts || {}) }
    delete next[name]
    state.layouts = next
    write()
  },

  theme: () => state.theme || 'dark',
  setTheme(name) { state.theme = name; write() },

  reset() { state = {}; write() },
}

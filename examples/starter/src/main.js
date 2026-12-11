// The workspace: a 1 / 2 / 4 chart grid, the watchlist, named layouts and the keyboard.
// Each cell is an independent chart created by `createChartPanel` and destroyed with it.
import { createChartPanel } from './panel.js'
import { createWatchlist } from './ui/watchlist.js'
import { h, menu, modal, popover } from './ui/dom.js'
import { store } from './store.js'

// Your key. The free tier runs without one; footprint, heatmaps and the panels need a plan.
const LICENSE_KEY = import.meta.env?.VITE_KLINE_LICENSE_KEY || null

const app = document.getElementById('app')
const side = h('aside.kc-side')
const grid = h('div.kc-grid')
const bar = h('div.kc-appbar')
app.append(h('div.kc-shell', null, bar, h('div.kc-main', null, side, grid)))

document.documentElement.dataset.theme = store.theme()

let panels = []
let focused = null

const watchlist = createWatchlist(side, {
  store,
  onPick: s => (focused || panels[0])?.setSymbol(s),
})

async function build(count) {
  for (const p of panels) p.destroy()
  panels = []
  grid.dataset.cells = String(count)
  store.setGrid(count)
  for (let i = 0; i < count; i++) {
    const cell = store.cell(i)
    // eslint-disable-next-line no-await-in-loop -- one engine at a time keeps the first paint quick
    const panel = await createChartPanel(grid, {
      index: i,
      symbol: cell.symbol || ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT'][i] || 'BTCUSDT',
      resolution: cell.resolution || '60',
      chartState: cell.chart || null,
      licenseKey: LICENSE_KEY,
      onFocus: (p) => { focused = p; paintFocus() },
    })
    panels.push(panel)
  }
  focused = panels[0]
  paintFocus()
}

function paintFocus() {
  for (const [i, p] of panels.entries()) {
    const el = grid.children[i]
    if (el) el.classList.toggle('kc-focus', p === focused && panels.length > 1)
  }
  watchlist.setCurrent(focused?.controller.getSymbol() || null)
}

/** The whole workspace: the grid and every cell. */
const snapshot = () => ({ grid: panels.length, cells: panels.map(p => p.snapshot()) })

async function applyLayout(layout) {
  if (!layout?.cells?.length) return
  layout.cells.forEach((cell, i) => store.setCell(i, cell))
  await build(layout.grid || layout.cells.length)
}

function openLayouts(anchor) {
  const saved = store.layouts()
  popover(anchor, close => menu([
    ...Object.entries(saved).map(([name, layout]) => ({
      label: name,
      hint: `${layout.cells?.length || 1} chart${(layout.cells?.length || 1) > 1 ? 's' : ''}`,
      onPick: () => applyLayout(layout),
    })),
    Object.keys(saved).length ? '-' : null,
    {
      label: 'Save workspace…',
      onPick: () => modal('Save workspace', (closeModal) => {
        const name = h('input.kc-in', { type: 'text', placeholder: 'Name', value: `Layout ${Object.keys(saved).length + 1}` })
        return h('div.kc-form', null,
          h('label.kc-row', null, h('span.kc-row-k', null, 'Name'), name),
          h('div.kc-form-foot', null,
            h('button.kc-btn.kc-ghost', { type: 'button', onclick: closeModal }, 'Cancel'),
            h('button.kc-btn', {
              type: 'button',
              onclick: () => { store.saveLayout(name.value.trim() || 'Layout', snapshot()); closeModal() },
            }, 'Save')))
      }, { width: 420 }),
    },
    Object.keys(saved).length
      ? {
        label: 'Delete a workspace…',
        onPick: () => popover(anchor, c => menu(Object.keys(saved).map(name => ({
          label: name,
          onPick: () => store.deleteLayout(name),
        })), c), { width: 220 }),
      }
      : null,
  ].filter(Boolean), close), { width: 240, align: 'right' })
}

const gridBtn = h('button.kc-btn', { type: 'button', title: 'Chart grid' }, 'Grid')
gridBtn.onclick = () => popover(gridBtn, close => menu([
  { label: '1 chart', active: panels.length === 1, onPick: () => build(1) },
  { label: '2 charts', active: panels.length === 2, onPick: () => build(2) },
  { label: '4 charts', active: panels.length === 4, onPick: () => build(4) },
], close), { width: 160 })

const layoutBtn = h('button.kc-btn', { type: 'button', title: 'Workspaces' }, 'Workspace')
layoutBtn.onclick = () => openLayouts(layoutBtn)

bar.append(
  h('span.kc-brand', null, 'kline-orderbook-chart ', h('span.kc-brand-s', null, 'starter')),
  h('span.kc-grow'),
  gridBtn,
  layoutBtn,
  h('a.kc-btn.kc-ghost', { href: 'https://tapedelta.io/docs/charting-library/getting-started', target: '_blank', rel: 'noopener' }, 'Docs'),
)

// `/` opens the instrument search of the focused chart, like a terminal.
window.addEventListener('keydown', (e) => {
  if (e.key !== '/' || e.target.matches('input, textarea, select')) return
  e.preventDefault()
  focused?.chart && document.querySelector('.kc-focus .kc-sym, .kc-panel .kc-sym')?.click()
})

// `?grid=4` opens a workspace straight from a link, and overrides what was stored.
const wanted = Number(new URLSearchParams(location.search).get('grid'))
build([1, 2, 4].includes(wanted) ? wanted : store.grid()).catch((e) => {
  grid.append(h('div.kc-fatal', null, `Could not start the chart: ${e.message}`))
  console.error(e)
})

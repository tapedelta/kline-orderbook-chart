// The workspace: a 1 / 2 / 4 chart grid, the watchlist, named layouts and the keyboard.
// Each cell is an independent chart created by `createChartPanel` and destroyed with it.
import { createChartPanel } from './panel.js'
import { createWatchlist } from './ui/watchlist.js'
import { defaultSymbols } from './feed.js'
import { h, menu, modal, popover } from './ui/dom.js'
import { store } from './store.js'

// Your key. The free tier runs without one; footprint, heatmaps and the panels need a plan.
const LICENSE_KEY = import.meta.env?.VITE_KLINE_LICENSE_KEY || null

const app = document.getElementById('app')
const side = h('aside.kc-side', { id: 'kc-side' })
const grid = h('div.kc-grid')
const bar = h('div.kc-appbar')
const notice = h('div.kc-notice', { hidden: true, role: 'status' })
const shell = h('div.kc-shell', null, bar, notice, h('div.kc-main', null, side, grid))
app.append(shell)

document.documentElement.dataset.theme = store.theme()

/** @type {import('./panel.js').ChartPanel[]} */
let panels = []
let focused = null
let defaults = []
let building = null

/** One line under the app bar for things the trader must know (license, storage). */
function say(text) {
  notice.textContent = text || ''
  notice.hidden = !text
}
store.onWriteError(() => say('This browser is not saving your workspace (storage full or disabled). Changes last until you close the tab.'))

function licenseLine(lic) {
  if (!lic) return ''
  if (!lic.valid && lic.error) return `License key not accepted here: ${lic.error}. The chart runs the free features.`
  if (lic.expired) return 'Your license has expired. The chart runs the free features until it is renewed.'
  if (lic.grace) return lic.warning || 'Your license has expired; paid features keep working during the grace period.'
  return lic.warning || ''
}

const watchlistHost = h('div')
side.append(watchlistHost)
let watchlist = null

async function build(count) {
  // A second click while charts are still starting waits for the first build instead of racing it.
  if (building) await building.catch(() => {})
  building = (async () => {
    for (const p of panels) p.destroy()
    panels = []
    grid.dataset.cells = String(count)
    store.setGrid(count)
    for (let i = 0; i < count; i++) {
      const cell = store.cell(i)
      const symbol = cell.symbol || defaults[i] || defaults[0]
      if (!symbol) throw new Error('the data source returned no symbols')
      // eslint-disable-next-line no-await-in-loop -- one engine at a time keeps the first paint quick
      const panel = await createChartPanel(grid, {
        index: i,
        symbol,
        resolution: cell.resolution || '60',
        chartState: cell.chart || null,
        licenseKey: LICENSE_KEY,
        onFocus: (p) => { focused = p; paintFocus() },
      })
      panels.push(panel)
    }
    focused = panels[0]
    paintFocus()
    say(licenseLine(panels[0]?.chart.license))
  })()
  return building
}

function paintFocus() {
  for (const [i, p] of panels.entries()) {
    const el = grid.children[i]
    if (el) el.classList.toggle('kc-focus', p === focused && panels.length > 1)
  }
  watchlist?.setCurrent(focused?.controller.getSymbol() || null)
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
  const names = Object.keys(saved)
  popover(anchor, close => menu([
    ...names.map(name => ({
      label: name,
      hint: `${saved[name].cells?.length || 1} chart${(saved[name].cells?.length || 1) > 1 ? 's' : ''}`,
      onPick: () => applyLayout(saved[name]),
    })),
    names.length ? '-' : null,
    {
      label: 'Save workspace…',
      onPick: () => modal('Save workspace', (closeModal) => {
        const name = h('input.kc-in', { type: 'text', placeholder: 'Name', value: `Layout ${names.length + 1}` })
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
    names.length
      ? {
        label: 'Delete a workspace…',
        onPick: () => popover(anchor, c => menu(names.map(name => ({
          label: name,
          onPick: () => store.deleteLayout(name),
        })), c), { width: 220 }),
      }
      : null,
    '-',
    {
      label: 'Reset everything…',
      onPick: () => modal('Reset everything', closeModal => h('div.kc-form', null,
        h('p.kc-text', null, 'Charts, drawings, indicators, saved workspaces and the watchlist go back to the defaults.'),
        h('div.kc-form-foot', null,
          h('button.kc-btn.kc-ghost', { type: 'button', onclick: closeModal }, 'Keep'),
          h('button.kc-btn.kc-danger', {
            type: 'button',
            onclick: () => { closeModal(); store.reset(); location.reload() },
          }, 'Reset'))), { width: 420 }),
    },
  ].filter(Boolean), close), { width: 240, align: 'right' })
}

const sideBtn = h('button.kc-btn.kc-side-btn', { type: 'button', 'aria-controls': 'kc-side', 'aria-expanded': 'false' }, 'Watchlist')
sideBtn.onclick = () => {
  const open = shell.classList.toggle('kc-side-open')
  sideBtn.setAttribute('aria-expanded', String(open))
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
  sideBtn,
  h('span.kc-brand', null, 'kline-orderbook-chart ', h('span.kc-brand-s', null, 'starter')),
  h('span.kc-grow'),
  gridBtn,
  layoutBtn,
  h('a.kc-btn.kc-ghost', { href: 'https://tapedelta.io/docs/charting-library/getting-started', target: '_blank', rel: 'noopener' }, 'Docs'),
)

// `/` opens the instrument search of the focused chart, like a terminal.
window.addEventListener('keydown', (e) => {
  if (e.key !== '/' || /** @type {HTMLElement} */ (e.target).matches('input, textarea, select')) return
  e.preventDefault()
  const i = panels.indexOf(focused)
  grid.children[i >= 0 ? i : 0]?.querySelector('.kc-sym')?.click()
})

async function start() {
  defaults = await defaultSymbols()
  watchlist = createWatchlist(watchlistHost, {
    store,
    defaults,
    onPick: (s) => {
      shell.classList.remove('kc-side-open')
      sideBtn.setAttribute('aria-expanded', 'false')
      ;(focused || panels[0])?.setSymbol(s)
    },
  })
  // `?grid=4` opens a workspace straight from a link, and overrides what was stored.
  const wanted = Number(new URLSearchParams(location.search).get('grid'))
  await build([1, 2, 4].includes(wanted) ? wanted : store.grid())
}

start().catch((e) => {
  grid.replaceChildren(h('div.kc-fatal', null, `Could not start the chart: ${e.message}`))
  console.error(e)
})

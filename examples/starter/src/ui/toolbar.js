// The toolbar: symbol, timeframes, chart type, indicators, theme and the drawing tools.
// Every control is one call into the chart — nothing here keeps a second copy of the state.
import { h, menu, popover } from './dom.js'
import { resolutionLabel } from '../feed.js'
import { openIndicatorCatalog } from './indicators.js'
import { openSymbolSearch } from './symbolSearch.js'

/** Shown on the strip; the rest live in the "more" menu. */
const QUICK = ['1', '5', '15', '60', '240', '1D']

const SERIES = [
  ['candles', 'Candles'], ['hollow', 'Hollow candles'], ['bars', 'Bars'],
  ['heikinAshi', 'Heikin Ashi'], ['line', 'Line'], ['area', 'Area'], ['baseline', 'Baseline'],
  ['stepLine', 'Step line'], ['columns', 'Columns'], ['highLow', 'High / low'],
]
const OTHER = [['footprint', 'Footprint'], ['renko', 'Renko'], ['tpo', 'TPO profile']]

const TOOLS = [
  ['cursor', 'Cursor'], ['trendline', 'Trend line'], ['hline', 'Horizontal line'],
  ['verticalline', 'Vertical line'], ['rectangle', 'Rectangle'], ['fib', 'Fib retracement'],
  ['textnote', 'Text'], ['long', 'Long position'], ['short', 'Short position'],
]

export function createToolbar(host, { chart, controller, panel, store }) {
  const symbolBtn = h('button.kc-btn.kc-sym', { type: 'button', title: 'Instrument (/)' }, '—')
  const tfStrip = h('div.kc-tf')
  const typeBtn = h('button.kc-btn', { type: 'button' }, 'Candles')
  const toolBtn = h('button.kc-btn', { type: 'button', title: 'Drawing tool' }, 'Cursor')

  symbolBtn.onclick = () => openSymbolSearch(controller, {
    current: controller.getSymbol(),
    recent: store.recent(),
    onPick: s => panel.setSymbol(s),
  })

  for (const r of QUICK) {
    tfStrip.append(h('button.kc-tf-b', {
      type: 'button',
      onclick: () => panel.setResolution(r),
      dataset: { res: r },
    }, resolutionLabel(r)))
  }
  const moreTf = h('button.kc-tf-b.kc-tf-more', { type: 'button', title: 'More timeframes' }, '⋯')
  moreTf.onclick = () => {
    const cfg = controller.getConfiguration()
    const all = cfg?.supportedResolutions || cfg?.supported_resolutions || QUICK
    popover(moreTf, close => menu(all.map(r => ({
      label: resolutionLabel(r),
      active: r === controller.getResolution(),
      onPick: () => panel.setResolution(r),
    })), close), { width: 150 })
  }
  tfStrip.append(moreTf)

  typeBtn.onclick = () => popover(typeBtn, close => menu([
    ...SERIES.map(([id, label]) => ({ label, active: chart.getChartTypeName() === id, onPick: () => panel.setChartType(id) })),
    '-',
    ...OTHER.map(([id, label]) => ({ label, active: chart.getChartTypeName() === id, onPick: () => panel.setChartType(id) })),
  ], close), { width: 210 })

  toolBtn.onclick = () => popover(toolBtn, close => menu(TOOLS.map(([id, label]) => ({
    label,
    onPick: () => {
      if (id === 'cursor') chart.cancelDrawing()
      else chart.startDrawing(id)
      toolBtn.textContent = label
    },
  })), close), { width: 190 })

  const bar = h('div.kc-toolbar', null,
    symbolBtn,
    tfStrip,
    typeBtn,
    h('button.kc-btn', { type: 'button', onclick: () => openIndicatorCatalog(chart, { onChange: () => panel.save() }) }, 'Indicators'),
    toolBtn,
    h('span.kc-grow'),
    h('button.kc-btn.kc-ghost', { type: 'button', title: 'Reset view', onclick: () => chart.resetView() }, 'Fit'),
    h('button.kc-btn.kc-ghost', {
      type: 'button',
      title: 'Theme',
      onclick: () => panel.setTheme(chart.getTheme() === 'dark' ? 'light' : 'dark'),
    }, 'Theme'))
  host.append(bar)

  return {
    sync() {
      symbolBtn.textContent = controller.getSymbol() || '—'
      const res = controller.getResolution()
      for (const b of tfStrip.querySelectorAll('.kc-tf-b')) {
        b.classList.toggle('kc-on', b.dataset.res === res)
      }
      const name = chart.getChartTypeName()
      typeBtn.textContent = [...SERIES, ...OTHER].find(([id]) => id === name)?.[1] || name
    },
    openSymbol: () => symbolBtn.click(),
    destroy() { bar.remove() },
  }
}

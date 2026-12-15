// One chart cell: the engine, a datafeed controller, the toolbar, the legend and the
// context menu. `destroy()` tears all of it down — a chart you drop without destroying it
// keeps its engine memory and its listeners, so the grid always calls this.
import { createChartBridge, createDatafeedController } from 'kline-orderbook-chart'
import { createFeed, resolutionLabel } from './feed.js'
import { createLegend } from './ui/legend.js'
import { createToolbar } from './ui/toolbar.js'
import { wireContextMenu } from './ui/contextMenu.js'
import { openIndicatorSettings } from './ui/indicators.js'
import { h } from './ui/dom.js'
import { store } from './store.js'

/**
 * @typedef {object} ChartPanel
 * @property {import('kline-orderbook-chart').ChartEngine} chart
 * @property {import('kline-orderbook-chart').DatafeedController} controller
 * @property {number} index
 * @property {(symbol: string) => Promise<void>} setSymbol
 * @property {(resolution: string) => Promise<void>} setResolution
 * @property {(name: import('kline-orderbook-chart').ChartTypeName) => void} setChartType
 * @property {(name: 'dark' | 'light') => void} setTheme
 * @property {(price: number) => void} addAlert
 * @property {() => { symbol: string | null, resolution: string | null, chart: object }} snapshot
 * @property {() => void} save
 * @property {() => void} focus
 * @property {() => void} destroy
 */

/**
 * @param {HTMLElement} host
 * @param {{ index?: number, symbol: string, resolution?: string, chartState?: object | null,
 *   licenseKey?: string | null, onFocus?: (p: ChartPanel) => void }} opts
 * @returns {Promise<ChartPanel>}
 */
export async function createChartPanel(host, {
  index = 0,
  symbol,
  resolution = '60',
  chartState = null,
  licenseKey = null,
  onFocus,
}) {
  const top = h('div.kc-panel-top')
  const canvas = h('canvas.kc-canvas')
  const status = h('div.kc-status', { hidden: true, role: 'status' })
  const stage = h('div.kc-stage', null, canvas, status)
  const root = h('div.kc-panel', null, top, stage)
  host.append(root)

  const chart = await createChartBridge(canvas, { licenseKey })
  chart.setTheme(store.theme())
  chart.enableVolume()
  // Hands the render loop to the engine's scheduler. Without it the chart holds the data
  // and paints nothing.
  chart.start()

  const alerts = []
  let nextAlert = 1
  let bars = 0

  /** The one message a cell shows over its chart: loading failed, no data, or nothing. */
  function showStatus(text, action) {
    status.replaceChildren()
    status.hidden = !text
    if (!text) return
    status.append(h('span.kc-status-t', null, text))
    if (action) status.append(h('button.kc-btn', { type: 'button', onclick: action.run }, action.label))
  }

  const datafeed = createFeed()
  const controller = createDatafeedController(chart, datafeed, {
    symbol,
    resolution,
    canvas,
    displayTimezone: 'local',
    onSymbolResolved: (info) => {
      legend.setMeta(info.name, resolutionLabel(controller.getResolution()), info.exchange || '')
      toolbar.sync()
      store.noteSymbol(info.name)
      save()
    },
    onBarsLoaded: ({ older, count }) => {
      if (!older) bars = count
      else bars += count
      if (!older && count === 0) {
        showStatus(`No data for ${controller.getSymbol()} at ${resolutionLabel(controller.getResolution())}`)
      } else if (bars > 0) {
        showStatus(null)
      }
    },
    onError: (e) => {
      // Older history failing is not worth covering the chart; the first load is.
      if (e.kind === 'history' && bars > 0) return
      const what = e.symbol ? `${e.symbol}${e.resolution ? ` ${resolutionLabel(e.resolution)}` : ''}` : 'the chart'
      const retry = e.retryInMs ? ` Retrying in ${Math.ceil(e.retryInMs / 1000)} s.` : ''
      showStatus(`Could not load ${what}: ${e.message}.${retry}`, { label: 'Retry', run: () => { showStatus(null); controller.reload() } })
    },
  })

  const legend = createLegend(chart, top, {
    onIndicatorClick: (i) => {
      const copy = chart.listBuiltinIndicators().find(x => x.id === i.id) || chart.listBuiltinIndicators()[0]
      if (copy) openIndicatorSettings(chart, copy.id, { onChange: save })
    },
    onIndicatorRemove: (i) => {
      if (!i.id) return
      chart.removeBuiltinIndicator(i.id)
      save()
    },
  })

  /** @type {ChartPanel} */
  const panel = {
    get chart() { return chart },
    get controller() { return controller },
    index,
    async setSymbol(next) {
      await controller.setSymbol(next)
      toolbar.sync()
      save()
    },
    async setResolution(next) {
      await controller.setResolution(next)
      legend.setMeta(controller.getSymbol() || '', resolutionLabel(next), controller.getSymbolInfo()?.exchange || '')
      toolbar.sync()
      save()
    },
    setChartType(name) {
      chart.setChartType(name)
      toolbar.sync()
      save()
    },
    setTheme(name) {
      chart.setTheme(name)
      store.setTheme(name)
      document.documentElement.dataset.theme = name
      save()
    },
    addAlert(price) {
      alerts.push({ handle: nextAlert++, price, label: price.toString() })
      chart.setPriceAlerts(alerts)
    },
    /** The cell's own slice of the workspace. */
    snapshot() {
      return {
        symbol: controller.getSymbol(),
        resolution: controller.getResolution(),
        chart: chart.saveChartState(),
      }
    },
    save() {
      store.setCell(index, panel.snapshot())
    },
    focus() { onFocus?.(panel) },
    destroy() {
      offContext?.()
      offState?.()
      toolbar.destroy()
      legend.destroy()
      controller.destroy()
      datafeed.destroy()
      chart.destroy()
      root.remove()
    },
  }
  const save = panel.save

  const toolbar = createToolbar(top, { chart, controller, panel, store })

  const offContext = wireContextMenu(chart, canvas, {
    decimals: () => controller.getSymbolInfo()?.pricePrecision ?? 2,
    onAlert: p => panel.addAlert(p),
    onSettings: () => {
      const first = chart.listBuiltinIndicators()[0]
      if (first) openIndicatorSettings(chart, first.id, { onChange: save })
    },
  })

  // Anything the trader changes on the chart itself (zoom, drawings, pane heights, styles).
  const offState = chart.onChartStateChange(() => save(), { delay: 600 })

  root.addEventListener('pointerdown', () => panel.focus(), true)

  await controller.ready.catch(() => {})
  // Style, indicators, panes and drawings. The symbol and timeframe come from the datafeed above.
  if (chartState) {
    const res = chart.loadChartState(chartState)
    if (res.skipped.length) console.warn('[state] not applied', res.skipped)
  }
  toolbar.sync()
  legend.setMeta(controller.getSymbol() || symbol, resolutionLabel(controller.getResolution() || resolution), '')

  return panel
}

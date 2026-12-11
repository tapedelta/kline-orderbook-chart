// One chart cell: the engine, a datafeed controller, the toolbar, the legend and the
// context menu. `destroy()` tears all of it down — a chart you drop without destroying it
// keeps its engine memory and its listeners, so the grid always calls this.
import { createChartBridge, createDatafeedController } from 'kline-orderbook-chart'
import { createSampleDatafeed, resolutionLabel } from './datafeed.js'
import { createLegend } from './ui/legend.js'
import { createToolbar } from './ui/toolbar.js'
import { wireContextMenu } from './ui/contextMenu.js'
import { openIndicatorSettings } from './ui/indicators.js'
import { h } from './ui/dom.js'
import { store } from './store.js'

export async function createChartPanel(host, {
  index = 0,
  symbol = 'BTCUSDT',
  resolution = '60',
  chartState = null,
  licenseKey = null,
  onFocus,
} = {}) {
  const top = h('div.kc-panel-top')
  const canvas = h('canvas.kc-canvas')
  const stage = h('div.kc-stage', null, canvas)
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

  const datafeed = createSampleDatafeed()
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
    onError: e => console.warn('[datafeed]', e.message || e),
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
  if (chartState) {
    const res = chart.loadChartState(chartState, { symbol: false, interval: false })
    if (res?.rejected?.length) console.warn('[state] rejected', res.rejected)
  }
  toolbar.sync()
  legend.setMeta(controller.getSymbol() || symbol, resolutionLabel(controller.getResolution() || resolution), '')

  return panel
}

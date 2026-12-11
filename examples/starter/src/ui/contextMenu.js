// Right-click (and touch long-press) menu on the chart. `addChartListener('contextmenu')`
// gives the price and time under the pointer and suppresses the browser menu.
import { h, menu, popover } from './dom.js'

export function wireContextMenu(chart, canvas, { onAlert, onSettings, decimals = () => 2 }) {
  return chart.addChartListener('contextmenu', (e) => {
    const price = e.price
    // The popover anchors to a 1 px box at the pointer.
    const spot = h('div', { style: {
      position: 'fixed', left: `${e.clientX}px`, top: `${e.clientY}px`, width: '1px', height: '1px',
    } })
    document.body.append(spot)
    const close = popover(spot, c => menu([
      { label: `Add alert at ${price.toFixed(decimals())}`, onPick: () => onAlert?.(price) },
      '-',
      { label: 'Reset view', onPick: () => chart.resetView() },
      { label: 'Auto-scale price', active: chart.getYAutoScale(), onPick: () => chart.setYAutoScale(!chart.getYAutoScale()) },
      { label: 'Copy price', onPick: () => navigator.clipboard?.writeText(price.toFixed(decimals())) },
      '-',
      { label: 'Chart settings…', onPick: () => onSettings?.() },
    ], c), { width: 240 })
    // Drop the anchor once the popover is gone.
    const cleanup = () => { spot.remove() }
    setTimeout(() => {
      const obs = new MutationObserver(() => {
        if (!document.querySelector('.kc-pop')) { obs.disconnect(); cleanup() }
      })
      obs.observe(document.body, { childList: true })
    }, 0)
    return close
  })
}

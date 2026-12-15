// OHLC legend of your own, fed by `onLegendDataChange` (the hovered bar, else the last).
// The chart can draw its own legend; this one shows how to build it in your markup instead.
import { clear, h } from './dom.js'

/**
 * @param {import('kline-orderbook-chart').ChartEngine} chart
 * @param {HTMLElement} host
 * @param {{ onIndicatorClick?: (i: any) => void, onIndicatorRemove?: (i: any) => void }} [handlers]
 */
export function createLegend(chart, host, { onIndicatorClick, onIndicatorRemove } = {}) {
  const meta = h('span.kc-leg-meta')
  const ohlc = h('span.kc-leg-ohlc')
  const inds = h('span.kc-leg-inds')
  const row = h('div.kc-legend', null, meta, ohlc, inds)
  host.append(row)

  const cell = (label, text, cls) => h('span.kc-leg-c', null,
    h('span.kc-leg-k', null, label), h('span', { class: cls || '' }, text))

  const off = chart.onLegendDataChange((d) => {
    clear(ohlc)
    clear(inds)
    if (!d) return
    const up = (d.change.value ?? 0) >= 0
    ohlc.append(
      cell('O', d.text.open), cell('H', d.text.high), cell('L', d.text.low),
      cell('C', d.text.close, up ? 'kc-up' : 'kc-dn'),
      cell('', d.text.change, up ? 'kc-up' : 'kc-dn'),
      cell('V', d.text.volume),
    )
    for (const i of d.indicators || []) {
      const values = (i.values || []).map(v => v.text).filter(Boolean).join('  ')
      inds.append(h('span.kc-leg-i', null,
        h('button.kc-leg-name', {
          type: 'button',
          title: 'Settings',
          onclick: () => onIndicatorClick?.(i),
          oncontextmenu: (e) => { e.preventDefault(); onIndicatorRemove?.(i) },
        }, i.name),
        values && h('span.kc-leg-v', null, values),
        // A visible remove button: touch screens have no right-click.
        h('button.kc-leg-x', { type: 'button', title: 'Remove', 'aria-label': `Remove ${i.name}`, onclick: () => onIndicatorRemove?.(i) }, '✕')))
    }
  })

  return {
    setMeta(symbol, timeframe, exchange) {
      clear(meta)
      meta.append(h('strong', null, symbol), h('span', null, timeframe), exchange && h('span', null, exchange))
    },
    destroy() { off?.(); row.remove() },
  }
}

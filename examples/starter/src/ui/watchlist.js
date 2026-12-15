// Watchlist: your own symbols with last price and 24 h change, click to chart.
// Quotes come from the same place as the bars — the chart is not a data source.
import { clear, h } from './dom.js'
import { tickers } from '../feed.js'

export function createWatchlist(host, { store, onPick, defaults = [] }) {
  let list = store.watchlist() || defaults.slice()
  let failed = false
  let current = null
  let timer = null
  const rows = h('div.kc-wl-rows')
  const input = h('input.kc-in.kc-wl-add', {
    type: 'text',
    placeholder: 'Add symbol',
    onkeydown: (e) => {
      if (e.key !== 'Enter') return
      const s = input.value.trim().toUpperCase()
      if (s && !list.includes(s)) { list.push(s); store.setWatchlist(list); input.value = ''; paint(); refresh() }
    },
  })

  host.append(h('div.kc-wl', null,
    h('div.kc-wl-head', null, h('span', null, 'Watchlist'), input),
    rows))

  const quotes = new Map()

  function paint() {
    clear(rows)
    if (!list.length) rows.append(h('div.kc-wl-empty', null, 'Type a symbol above to add it.'))
    if (failed) rows.append(h('div.kc-wl-empty', null, 'Quotes unavailable; retrying.'))
    for (const s of list) {
      const q = quotes.get(s)
      const up = (q?.changePct ?? 0) >= 0
      rows.append(h('div.kc-wl-row', { class: s === current ? 'kc-cur' : '' },
        h('button.kc-wl-s', { type: 'button', onclick: () => onPick(s) }, s),
        h('span.kc-wl-p', null, q ? q.last.toString() : '—'),
        h('span.kc-wl-c', { class: up ? 'kc-up' : 'kc-dn' }, q ? `${up ? '+' : ''}${q.changePct.toFixed(2)}%` : ''),
        h('button.kc-wl-x', {
          type: 'button', title: 'Remove', 'aria-label': `Remove ${s}`,
          onclick: () => { list = list.filter(x => x !== s); store.setWatchlist(list); paint() },
        }, '✕')))
    }
  }

  async function refresh() {
    // A quote failure must not break the chart; the list says so and the next tick retries.
    try {
      for (const q of await tickers(list)) quotes.set(q.symbol, q)
      failed = false
    } catch {
      failed = true
    }
    paint()
  }

  paint()
  refresh()
  // Quotes while the tab is visible only — a hidden tab costs nothing.
  const tick = () => { if (!document.hidden) refresh() }
  timer = setInterval(tick, 5000)
  document.addEventListener('visibilitychange', tick)

  return {
    setCurrent(symbol) {
      current = symbol
      if (symbol && !list.includes(symbol)) { list.unshift(symbol); store.setWatchlist(list); refresh() }
      paint()
    },
    destroy() {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    },
  }
}

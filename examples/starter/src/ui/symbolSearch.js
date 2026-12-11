// Symbol search: a modal over `controller.searchSymbols()`, which calls your datafeed's
// `searchSymbols`. Keyboard: type to filter, ↑ ↓ to move, Enter to load, Escape to close.
import { clear, h, modal } from './dom.js'

export function openSymbolSearch(controller, { current, recent = [], onPick }) {
  let rows = []
  let active = 0
  let seq = 0

  const list = h('div.kc-search-list')
  const input = h('input.kc-search-in', {
    type: 'search',
    placeholder: 'Search instruments…',
    autocomplete: 'off',
    spellcheck: 'false',
    oninput: () => run(input.value),
    onkeydown: (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1) }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1) }
      else if (e.key === 'Enter') { e.preventDefault(); pick(rows[active]) }
    },
  })

  const close = modal('Instrument', () => h('div.kc-search', null,
    h('div.kc-search-head', null, input),
    list), { width: 520 })

  function pick(row) {
    if (!row) return
    close()
    onPick(row.symbol)
  }

  function move(step) {
    if (!rows.length) return
    active = (active + step + rows.length) % rows.length
    paint()
  }

  function paint() {
    clear(list)
    if (!rows.length) {
      list.append(h('div.kc-search-empty', null, 'No match'))
      return
    }
    rows.forEach((r, i) => list.append(h('button.kc-search-row', {
      type: 'button',
      class: [i === active && 'kc-active', r.symbol === current && 'kc-cur'].filter(Boolean).join(' '),
      onmouseenter: () => { active = i; paint() },
      onclick: () => pick(r),
    },
    h('span.kc-search-s', null, r.symbol),
    h('span.kc-search-d', null, r.description || ''),
    h('span.kc-search-x', null, r.exchange || ''))))
    list.querySelector('.kc-active')?.scrollIntoView({ block: 'nearest' })
  }

  async function run(query) {
    const mine = ++seq
    const q = String(query || '').trim()
    if (!q && recent.length) {
      rows = recent.map(s => ({ symbol: s, description: 'Recent', exchange: '' }))
      active = 0
      paint()
      return
    }
    try {
      const found = await controller.searchSymbols(q)
      if (mine !== seq) return
      rows = found.map(r => ({ symbol: r.symbol || r.full_name, description: r.description, exchange: r.exchange }))
    } catch (e) {
      if (mine !== seq) return
      rows = []
      list.append(h('div.kc-search-empty', null, `Search failed: ${e.message}`))
    }
    active = 0
    paint()
  }

  run('')
  input.focus()
  return close
}

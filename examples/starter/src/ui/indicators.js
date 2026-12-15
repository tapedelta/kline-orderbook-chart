// Indicators: the catalog from `listBuiltinIndicatorTypes()` and a settings dialog BUILT FROM
// the schema each type publishes (`params[]` + `defaults`), so a new indicator — or a new
// parameter on one — needs no change here.
import { clear, h, modal } from './dom.js'

const title = s => String(s || '').replace(/[_.]/g, ' ').replace(/\b\w/g, c => c.toUpperCase())

/** The indicator catalog, grouped, with add / remove per type. */
/**
 * @param {import('kline-orderbook-chart').ChartEngine} chart
 * @param {{ onChange?: () => void }} [options]
 */
export function openIndicatorCatalog(chart, { onChange } = {}) {
  const types = chart.listBuiltinIndicatorTypes()
  const groups = new Map()
  for (const t of types) {
    const key = t.groups?.[0] || 'other'
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(t)
  }

  const body = h('div.kc-ind')
  const filter = h('input.kc-search-in', {
    type: 'search', placeholder: 'Filter indicators…', oninput: () => paint(filter.value),
  })

  const close = modal('Indicators', () => h('div', null,
    h('div.kc-search-head', null, filter), body), { width: 620 })

  function paint(query) {
    const q = String(query || '').trim().toLowerCase()
    clear(body)
    const live = chart.listBuiltinIndicators()
    for (const [group, list] of groups) {
      const hit = list.filter(t => !q || t.type.toLowerCase().includes(q))
      if (!hit.length) continue
      body.append(h('p.kc-ind-group', null, title(group)))
      for (const t of hit) {
        const copies = live.filter(i => i.type === t.type)
        body.append(h('div.kc-ind-row', { class: t.locked ? 'kc-dim' : '' },
          h('span.kc-ind-n', null, title(t.type), t.pane && h('span.kc-tag', null, 'pane')),
          h('span.kc-ind-c', null, copies.length ? `${copies.length} on chart` : ''),
          t.locked
            ? h('span.kc-ind-lock', null, 'Not in your plan')
            : h('button.kc-btn', {
              type: 'button',
              onclick: () => {
                const id = chart.addBuiltinIndicator(t.type)
                if (!id) return
                onChange?.()
                paint(filter.value)
              },
            }, 'Add'),
          copies.length
            ? h('button.kc-btn.kc-ghost', {
              type: 'button',
              onclick: () => {
                chart.removeBuiltinIndicator(copies[copies.length - 1].id)
                onChange?.()
                paint(filter.value)
              },
            }, 'Remove')
            : null))
      }
    }
    if (!body.childElementCount) body.append(h('div.kc-search-empty', null, 'No match'))
  }

  paint('')
  filter.focus()
  return close
}

/**
 * Settings of one indicator copy. Every row comes from the type's `params` schema:
 * `bool` → checkbox, `int` / `float` → number, `color` → colour input, `enum` → select.
 */
/**
 * @param {import('kline-orderbook-chart').ChartEngine} chart
 * @param {string} instanceId
 * @param {{ onChange?: () => void }} [options]
 */
export function openIndicatorSettings(chart, instanceId, { onChange } = {}) {
  const live = chart.listBuiltinIndicators().find(i => i.id === instanceId)
  if (!live) return () => {}
  const type = chart.listBuiltinIndicatorTypes().find(t => t.type === live.type)
  if (!type) return () => {}
  const values = { ...type.defaults, ...(chart.getBuiltinIndicatorParams(instanceId) || {}) }

  const apply = (key, value) => {
    const res = chart.setBuiltinIndicatorParams(instanceId, { [key]: value })
    if (res?.rejected?.length) console.warn('rejected', res.rejected)
    onChange?.()
  }

  const field = (p) => {
    const v = values[p.key]
    if (p.type === 'bool') {
      return h('input', { type: 'checkbox', checked: !!v, onchange: e => apply(p.key, e.target.checked) })
    }
    if (p.type === 'color') {
      // The engine takes any CSS colour; `input[type=color]` has no alpha, so a text field too.
      const text = h('input.kc-in.kc-in-s', { type: 'text', value: String(v ?? ''), onchange: e => apply(p.key, e.target.value) })
      const swatch = h('input.kc-swatch', {
        type: 'color',
        value: /^#[0-9a-f]{6}/i.test(String(v)) ? String(v).slice(0, 7) : '#d4a60a',
        oninput: (e) => { text.value = e.target.value; apply(p.key, e.target.value) },
      })
      return h('span.kc-color', null, swatch, text)
    }
    if (p.type === 'enum') {
      return h('select.kc-in', { onchange: e => apply(p.key, coerce(p, e.target.value)) },
        (p.options || []).map(o => h('option', { value: String(o.value), selected: String(o.value) === String(v) }, o.label)))
    }
    return h('input.kc-in', {
      type: 'number',
      value: v ?? '',
      min: p.min ?? '',
      max: p.max ?? '',
      step: p.step ?? (p.type === 'int' ? 1 : 'any'),
      onchange: e => apply(p.key, p.type === 'int' ? parseInt(e.target.value, 10) : parseFloat(e.target.value)),
    })
  }

  const coerce = (p, raw) => {
    const opt = (p.options || []).find(o => String(o.value) === raw)
    return opt ? opt.value : raw
  }

  const byGroup = new Map()
  for (const p of type.params) {
    const g = p.group || 'general'
    if (!byGroup.has(g)) byGroup.set(g, [])
    byGroup.get(g).push(p)
  }

  return modal(`${title(type.type)} — settings`, close => h('div.kc-form', null,
    [...byGroup].map(([group, params]) => h('div', null,
      h('p.kc-ind-group', null, title(group)),
      params.map(p => h('label.kc-row', null, h('span.kc-row-k', null, title(p.key)), field(p))))),
    type.templates?.length
      ? h('div', null,
        h('p.kc-ind-group', null, 'Templates'),
        h('div.kc-chips', null, type.templates.map(t => h('button.kc-btn.kc-ghost', {
          type: 'button',
          onclick: () => { chart.setBuiltinIndicatorParams(instanceId, t.params); onChange?.(); close() },
        }, t.name))))
      : null,
    h('div.kc-form-foot', null,
      h('button.kc-btn.kc-ghost', {
        type: 'button',
        onclick: () => { chart.setBuiltinIndicatorParams(instanceId, type.defaults); onChange?.(); close() },
      }, 'Reset'),
      h('button.kc-btn.kc-ghost', {
        type: 'button',
        onclick: () => { chart.removeBuiltinIndicator(instanceId); onChange?.(); close() },
      }, 'Remove'),
      h('button.kc-btn', { type: 'button', onclick: close }, 'Done'))), { width: 520 })
}

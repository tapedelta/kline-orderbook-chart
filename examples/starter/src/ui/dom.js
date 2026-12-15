// Element helpers, a dropdown and a modal. No framework, no dependencies — copy what you need.

/** `h('div.row', { onclick }, child, 'text')`. A tag of `div.a.b` sets the classes. */
export function h(tag, props, ...children) {
  const [name, ...classes] = tag.split('.')
  const el = document.createElement(name || 'div')
  if (classes.length) el.className = classes.join(' ')
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v)
    else if (k === 'class') el.className = [el.className, v].filter(Boolean).join(' ')
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v)
    else if (k === 'dataset' && typeof v === 'object') Object.assign(el.dataset, v)
    else if (k === 'html') el.innerHTML = v
    else if (k in el && k !== 'list') el[k] = v
    else el.setAttribute(k, v === true ? '' : v)
  }
  for (const c of children.flat(9)) {
    if (c == null || c === false) continue
    el.append(c instanceof Node ? c : document.createTextNode(String(c)))
  }
  return el
}

export const clear = el => { while (el.firstChild) el.firstChild.remove() }

/** One open popover at a time: the next `popover()` call closes the previous one. */
let openPopover = null

/**
 * Anchored popover. `build(close)` returns the body.
 * Closes on an outside pointerdown, on Escape and on scroll.
 * @param {HTMLElement} anchor
 * @param {(close: () => void) => Node} build
 * @param {{ align?: 'left' | 'right', width?: number }} [options]
 */
export function popover(anchor, build, { align = 'left', width } = {}) {
  closePopover()
  const box = h('div.kc-pop')
  if (width) box.style.width = `${width}px`
  const close = () => {
    if (openPopover !== entry) return
    document.removeEventListener('pointerdown', onDown, true)
    document.removeEventListener('keydown', onKey, true)
    window.removeEventListener('resize', close)
    window.removeEventListener('scroll', close, true)
    box.remove()
    openPopover = null
    anchor.classList.remove('kc-on')
  }
  const onDown = (e) => { if (!box.contains(e.target) && !anchor.contains(e.target)) close() }
  const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close() } }
  const entry = { anchor, close }

  box.append(build(close))
  document.body.append(box)
  const r = anchor.getBoundingClientRect()
  const w = box.offsetWidth
  const left = align === 'right' ? r.right - w : r.left
  box.style.left = `${Math.max(8, Math.min(left, innerWidth - w - 8))}px`
  const below = innerHeight - r.bottom
  if (below < box.offsetHeight + 16 && r.top > below) box.style.top = `${r.top - box.offsetHeight - 4}px`
  else box.style.top = `${r.bottom + 4}px`

  anchor.classList.add('kc-on')
  openPopover = entry
  // The pointerdown that opened this popover must not close it.
  setTimeout(() => {
    document.addEventListener('pointerdown', onDown, true)
    document.addEventListener('keydown', onKey, true)
    window.addEventListener('resize', close)
    window.addEventListener('scroll', close, true)
  }, 0)
  return close
}

export function closePopover() { openPopover?.close() }

/** Menu rows for a popover: `[{ label, hint, active, disabled, onPick }]`. */
export function menu(items, close) {
  return h('div.kc-menu', null, items.map(it => it === '-'
    ? h('div.kc-sep')
    : h('button.kc-item', {
      type: 'button',
      class: [it.active && 'kc-active', it.disabled && 'kc-dim'].filter(Boolean).join(' '),
      disabled: !!it.disabled,
      onclick: () => { close(); it.onPick?.() },
    },
    h('span.kc-item-l', null, it.label),
    it.hint && h('span.kc-item-h', null, it.hint),
    it.active && h('span.kc-tick', null, '✓'))))
}

/** Centred dialog. `build(close)` returns the body. Closes on the backdrop, the X and Escape. */
export function modal(title, build, { width = 560 } = {}) {
  const wrap = h('div.kc-modal-wrap')
  const close = () => {
    document.removeEventListener('keydown', onKey, true)
    wrap.remove()
  }
  const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close() } }
  const box = h('div.kc-modal', { style: { width: `${width}px` } },
    h('div.kc-modal-head', null,
      h('span.kc-modal-t', null, title),
      h('button.kc-x', { type: 'button', 'aria-label': 'Close', onclick: close }, '✕')))
  box.append(build(close))
  wrap.append(box)
  wrap.addEventListener('pointerdown', (e) => { if (e.target === wrap) close() })
  document.body.append(wrap)
  document.addEventListener('keydown', onKey, true)
  return close
}

/** `44.1235` → `44.12` with the instrument's own decimals. */
export const fmt = (v, decimals = 2) => (Number.isFinite(v) ? v.toFixed(decimals) : '—')

/** `1234567` → `1.23M`. */
export function compact(v) {
  const a = Math.abs(v)
  if (!Number.isFinite(v)) return '—'
  if (a >= 1e9) return `${(v / 1e9).toFixed(2)}B`
  if (a >= 1e6) return `${(v / 1e6).toFixed(2)}M`
  if (a >= 1e3) return `${(v / 1e3).toFixed(2)}K`
  return v.toFixed(a < 10 ? 2 : 0)
}

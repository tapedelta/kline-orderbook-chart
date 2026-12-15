// Resolution strings of the chart's datafeed contract: '1' = 1 minute, '15S', '4h', '1D', '1W', '1M'.

/** @type {Record<string, number>} */
const UNIT = { S: 1, s: 1, h: 3600, H: 3600, D: 86400, d: 86400, W: 604800, w: 604800 }

/** Bar length in seconds. Calendar months count as 30 days (used for paging only). */
export function resolutionSeconds(resolution) {
  const s = String(resolution).trim()
  if (/^\d+$/.test(s)) return Number(s) * 60
  const m = /^(\d*)([SshHDdWwM])$/.exec(s)
  if (!m) throw new Error(`Unknown resolution "${resolution}"`)
  const n = m[1] ? Number(m[1]) : 1
  return m[2] === 'M' ? n * 30 * 86400 : n * UNIT[m[2]]
}

/** Open time of the bar that contains `t` (Unix seconds), on a UTC grid. */
export function barOpen(t, resolution) {
  const s = String(resolution).trim()
  if (/M$/.test(s)) {
    const d = new Date(t * 1000)
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) / 1000
  }
  if (/[Ww]$/.test(s)) {
    // Weeks open on Monday 00:00 UTC.
    const day = Math.floor(t / 86400)
    return (day - ((day + 3) % 7)) * 86400
  }
  const len = resolutionSeconds(s)
  return Math.floor(t / len) * len
}

/** Bar times in Unix seconds; a value above 1e11 is read as milliseconds. */
export const toSeconds = (t) => (t > 1e11 ? Math.floor(t / 1000) : Math.floor(t))

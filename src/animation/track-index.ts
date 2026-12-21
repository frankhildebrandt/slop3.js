/** Find the last segment starting at or before the requested time, or -1 before the first. */
export function trackIndex(segments: readonly { start: number }[], time: number) {
  if (!Number.isFinite(time)) throw new RangeError('Expected finite seconds.')
  let lo = 0, hi = segments.length
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (segments[mid].start <= time) lo = mid + 1
    else hi = mid
  }
  return lo - 1
}

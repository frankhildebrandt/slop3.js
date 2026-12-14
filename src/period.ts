/** Bound the rounding error when measuring a small phase on a large clock or path. */
export function roundoff(value: number, period: number, offset = 0) {
  return 2 * Number.EPSILON * Math.max(period, Math.abs(value), Math.abs(offset))
}

/** Wrap signed input and snap either side of the seam to the start. */
export function wrap(value: number, period: number, tolerance: number) {
  const phase = ((value % period) + period) % period
  return phase <= tolerance || period - phase <= tolerance ? 0 : phase
}

/** Linear interpolation with extrapolation outside the unit interval. */
export const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** Cubic ease with flat endpoints and a clamped parameter. */
export function smooth(value: number) {
  const t = Math.min(1, Math.max(0, value))
  return t * t * (3 - 2 * t)
}

/** Ease a value between two distinct edges in either order. */
export function smoothstep(low: number, high: number, value: number) {
  return smooth((value - low) / (high - low))
}

/** Wrap a heading to the signed half-turn interval. */
export const wrapAngle = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))

/** Signed shortest turn from one heading to another in radians. */
export const angleDifference = (from: number, to: number) => wrapAngle(to - from)

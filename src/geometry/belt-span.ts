export type Pulley = readonly [x: number, y: number, radius: number]

/** External tangent from the first pulley to the second. Positive side turns the axle vector by +90° for equal radii. */
export function beltSpan([x, y, a]: Pulley, [u, v, b]: Pulley, side: -1 | 1 = 1) {
  const dx = u - x, dy = v - y
  const distance = Math.hypot(dx, dy)
  if (!(a > 0 && b > 0 && distance > Math.abs(a - b) && Number.isFinite(distance) && Math.abs(side) === 1)) {
    throw new RangeError('Expected finite pulleys with a nonzero external tangent and side ±1.')
  }
  const along = (a - b) / distance
  const across = Math.sqrt((1 - along) * (1 + along))
  const nx = dx / distance * along - dy / distance * side * across
  const ny = dy / distance * along + dx / distance * side * across
  return {
    from: [x + a * nx, y + a * ny] as const,
    to: [u + b * nx, v + b * ny] as const,
    angle: Math.atan2(-side * nx, side * ny),
    length: distance * across,
  }
}

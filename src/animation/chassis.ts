export type WheelHeights = readonly [frontLeft: number, frontRight: number, rearLeft: number, rearRight: number]

/** Fit a body plane over four wheel contacts, with +Y up, +X right and +Z forward.
 * Apply local roll about Z, then pitch about X, then the vehicle's heading.
 * Twist is the height left over at the front left and rear right, negated at the other two wheels.
 */
export function chassisPose(track: number, wheelbase: number, wheels: WheelHeights) {
  if (!(track > 0 && wheelbase > 0) || !Number.isFinite(track) || !Number.isFinite(wheelbase)) {
    throw new RangeError('Expected positive, finite axle dimensions.')
  }
  const [fl, fr, rl, rr] = wheels
  if (![fl, fr, rl, rr].every(Number.isFinite)) throw new RangeError('Expected four finite wheel heights.')

  const front = fl / 2 + fr / 2, rear = rl / 2 + rr / 2
  const right = fr / 2 + rr / 2, left = fl / 2 + rl / 2
  const pitch = Math.atan2(rear - front, wheelbase)
  return {
    height: front / 2 + rear / 2,
    pitch,
    roll: Math.atan2((right - left) * Math.cos(pitch), track),
    twist: (fl / 4 - fr / 4) + (rr / 4 - rl / 4),
  }
}

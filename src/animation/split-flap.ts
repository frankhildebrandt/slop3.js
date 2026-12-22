/** The half of a printed card facing the viewer as the leaf falls toward them. */
export interface FlapLeaf {
  index: number
  half: 'upper' | 'lower'
  /** Rotation about +X, in radians from the upright position, with +Y up and +Z out. */
  angle: number
  /** Unsigned projected height and forward travel of the tip, in half-card lengths. */
  height: number
  depth: number
}

/** Seek a cyclic split-flap wheel. Each whole step holds one complete card. */
export function splitFlap(position: number, count: number): { upper: number, lower: number, leaf: FlapLeaf | null } {
  if (!Number.isFinite(position) || !Number.isSafeInteger(count) || count < 2) {
    throw new RangeError('Expected a finite card position and at least two slots.')
  }
  const whole = Math.floor(position)
  const slot = whole % count
  const lower = slot < 0 ? slot + count : slot || 0
  if (position === whole) return { upper: lower, lower, leaf: null }

  const upper = (lower + 1) % count
  const phase = position - whole
  const angle = Math.PI * phase
  const front = phase < .5
  return {
    upper, lower,
    leaf: {
      index: front ? lower : upper,
      half: front ? 'upper' : 'lower',
      angle,
      height: Math.abs(Math.cos(angle)),
      depth: Math.sin(angle),
    },
  }
}

import { clamp } from './patterns.js'

/** Radii are measured in texture repeats. Angles are in radians from the positive U axis. */
export type HeightFilter =
  | { type: 'bevel'; radius: number }
  | { type: 'directionalBlur'; radius: number; angle: number }
  | { type: 'slopeBlur'; radius: number; strength: number }
  | { type: 'curvature'; radius: number; strength: number; mode: 'edges' | 'cavities' | 'both' }

type Field = (u: number, v: number) => number

/** Sum four quarter turns of an offset around the current point. */
function cross(read: Field, u: number, v: number, x: number, y: number) {
  return read(u + x, v + y) + read(u - x, v - y) + read(u - y, v + x) + read(u + y, v - x)
}

/** Round hard transitions with two symmetric rings, concentrating samples near the center. */
function bevel(read: Field, radius: number): Field {
  const step = radius / 8
  return (u, v) => clamp((
    cross(read, u, v, step, 3 * step) + cross(read, u, v, step, -3 * step) +
    cross(read, u, v, 2 * step, 7 * step) + cross(read, u, v, 2 * step, -7 * step)
  ) / 16)
}

/** A symmetric triangular kernel preserves the center of a streak. */
function directionalBlur(read: Field, radius: number, angle: number): Field {
  const x = Math.cos(angle) * radius / 7, y = Math.sin(angle) * radius / 7
  return (u, v) => {
    let total = 8 * read(u, v)
    for (let i = 1; i <= 7; i++) {
      total += (8 - i) * (read(u + i * x, v + i * y) + read(u - i * x, v - i * y))
    }
    return clamp(total / 64)
  }
}

/** Average samples downhill, limiting even steep gradients to one radius of travel. */
function slopeBlur(read: Field, radius: number, strength: number): Field {
  return (u, v) => {
    const dx = read(u - radius, v) - read(u + radius, v)
    const dy = read(u, v - radius) - read(u, v + radius)
    const length = Math.sqrt(dx * dx + dy * dy)
    if (!length) return clamp(read(u, v))
    const step = Math.min(strength, 1 / length) * radius / 4
    const x = dx * step, y = dy * step
    let total = read(u, v) + read(u + 4 * x, v + 4 * y)
    for (let i = 1; i <= 3; i++) total += 2 * read(u + i * x, v + i * y)
    return clamp(total / 8)
  }
}

/** The reader supplies wrapped unit heights. Zero radius disables smoothing and gives a black curvature mask. */
export function heightFilter(filter: HeightFilter, read: Field): Field {
  const { radius } = filter
  if (clamp(radius) !== radius) throw new RangeError('Expected a filter radius between zero and one.')
  if (filter.type === 'slopeBlur' || filter.type === 'curvature') {
    if (!Number.isFinite(filter.strength) || filter.strength < 0) {
      throw new RangeError('Expected a finite nonnegative filter strength.')
    }
  }
  switch (filter.type) {
    case 'bevel': return radius ? bevel(read, radius) : read
    case 'directionalBlur':
      if (!Number.isFinite(filter.angle)) throw new RangeError('Expected a finite blur angle.')
      return radius ? directionalBlur(read, radius, filter.angle) : read
    case 'slopeBlur': return radius && filter.strength ? slopeBlur(read, radius, filter.strength) : read
    case 'curvature': {
      const { mode, strength } = filter
      if (mode !== 'edges' && mode !== 'cavities' && mode !== 'both') throw new RangeError('Unknown curvature mode.')
      if (!radius || !strength) return () => 0
      return (u, v) => {
        const delta = read(u, v) - cross(read, u, v, radius, 0) / 4
        const amount = mode === 'both' ? Math.abs(delta) : mode === 'edges' ? delta : -delta
        return clamp(amount * strength)
      }
    }
    default: throw new RangeError('Unknown height filter.')
  }
}

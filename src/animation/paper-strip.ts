import { smoothstep } from './interpolation.js'
import { paperFlight } from './paper-flight.js'

export interface PaperStrip {
  length: number
  width: number
  /** Offset the flutter of neighbouring strips in radians. */
  phase?: number
  /** Signed lateral travel in strip lengths. */
  wind?: number
}

/**
 * Feed a ribbon downward from a slot (0 to 1), then let it tumble free (1 to 2).
 * Write XYZ pairs from the slot to the leading edge, left then right, with +Y up.
 * Each pair spans the full width. Successive midpoints stay one link apart.
 */
export function paperStrip(travel: number, { length, width, phase = 0, wind = 0 }: PaperStrip, out: Float32Array) {
  if (!(travel >= 0 && travel <= 2 && length > 0 && length < Infinity && width > 0 && width < Infinity)) {
    throw new RangeError('Expected travel in [0,2] and positive finite dimensions.')
  }
  if (out.length < 12 || out.length % 6) throw new RangeError('Supply at least two complete XYZ pairs.')

  const feed = Math.min(1, travel), fall = travel - feed
  const flight = paperFlight(fall, phase, wind)
  const free = smoothstep(0, .56, fall)
  const turn = phase + 9 * fall
  const slope = Math.atan(.46 * wind)
  const links = out.length / 6 - 1
  const step = length * feed / links
  let x = length * flight.x, y = -.58 * length * flight.y, z = length * flight.z

  for (let i = 0; i <= links; i++) {
    const s = feed * i / links
    const wave = phase + 2.4 * feed - 6 * s + 13 * fall
    const lean = slope * smoothstep(0, .6, s) + .21 * s * Math.sin(wave) + free * Math.sin(turn)
    const pitch = .29 * s * Math.cos(wave) + .79 * free * Math.cos(turn)
    const twist = .94 * s * Math.sin(wave) + free * 9 * fall
    const sinLean = Math.sin(lean), cosLean = Math.cos(lean)
    const sinPitch = Math.sin(pitch), cosPitch = Math.cos(pitch)
    if (i) {
      x += step * sinLean * cosPitch
      y -= step * cosLean * cosPitch
      z += step * sinPitch
    }
    const flat = .5 * width * Math.cos(twist), roll = .5 * width * Math.sin(twist)
    const dx = flat * cosLean - roll * sinLean * sinPitch
    const dy = flat * sinLean + roll * cosLean * sinPitch
    const dz = roll * cosPitch
    const j = i * 6
    out[j] = x - dx
    out[j + 1] = y - dy
    out[j + 2] = z - dz
    out[j + 3] = x + dx
    out[j + 4] = y + dy
    out[j + 5] = z + dz
  }
  return out
}

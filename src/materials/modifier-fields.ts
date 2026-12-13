import { detailField, type DetailField } from './detail-fields.js'
import { cells, clamp, fbm, fraction } from './patterns.js'
import type { Sampler } from './surface.js'

/** Frequency is measured in whole repeats per UV tile. Seeded fields accept integer seeds. */
export type TextureSource =
  | { type: 'noise'; period: number; seed: number; octaves: number; gain: number }
  | { type: 'cells'; period: number; seed: number }
  | { type: 'wave' | 'checker'; period: number }
  | { type: 'bricks'; period: number; mortar: number; stagger: number }
  | { type: 'gradient'; axis: 'u' | 'v' | 'radial' }
  | { type: 'constant'; value: number }
  | DetailField

export function unit(value: number) {
  if (clamp(value) !== value) throw new RangeError('Expected a value between zero and one.')
  return value
}

export function checkPattern(period: number, seed = 0) {
  if (!Number.isSafeInteger(period) || period < 1) throw new RangeError('Expected a positive integer period.')
  if (!Number.isSafeInteger(seed)) throw new RangeError('Expected an integer seed.')
}

/** The same field can seed a material, drive a modifier or control its coverage. */
export function textureField(source: TextureSource): (u: number, v: number) => number {
  if ('period' in source) checkPattern(source.period, 'seed' in source ? source.seed : 0)
  switch (source.type) {
    case 'constant': {
      const value = unit(source.value)
      return () => value
    }
    case 'gradient':
      switch (source.axis) {
        case 'u': return u => fraction(u)
        case 'v': return (_, v) => fraction(v)
        case 'radial': return (u, v) => clamp(2 * Math.hypot(fraction(u) - .5, fraction(v) - .5))
        default: throw new RangeError('Unknown gradient axis.')
      }
    case 'wave': {
      const { period } = source
      return u => .5 + .5 * Math.sin(2 * Math.PI * period * u)
    }
    case 'checker': {
      const n = 2 * source.period
      return (u, v) => (Math.floor(u * n) + Math.floor(v * n)) & 1
    }
    case 'bricks': {
      const { period, mortar, stagger } = source
      const inset = unit(mortar) / 2
      unit(stagger)
      return (u, v) => {
        const y = v * period * 2
        const x = u * period + (Math.floor(y) & 1) * stagger
        const edge = Math.min(1 - Math.abs(2 * fraction(x) - 1), .5 - Math.abs(fraction(y) - .5))
        return Number(edge >= inset)
      }
    }
    case 'cells': {
      const { period, seed } = source
      return (u, v) => clamp(2 * cells(u, v, period, seed).boundary)
    }
    case 'noise': {
      const { period, seed, octaves, gain } = source
      if (!Number.isInteger(octaves) || octaves < 1 || octaves > 24 || clamp(gain) !== gain) {
        throw new RangeError('Expected 1–24 octaves and a gain between zero and one.')
      }
      return (u, v) => fbm(u, v, period, seed, octaves, gain)
    }
    case 'cracks': case 'scratches': case 'grain': case 'scatter': return detailField(source)
    default: throw new RangeError('Unknown texture source.')
  }
}

export function grayscale(source: TextureSource): Sampler {
  const field = textureField(source)
  return (u, v) => {
    const height = field(u, v), gray = height * 255
    return { color: [gray, gray, gray], height, roughness: .5 }
  }
}

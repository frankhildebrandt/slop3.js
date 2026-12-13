import { transform } from './layers.js'
import { blendColor, channel, coverage, operator, read, type MaterialChannel, type Modulation } from './modifier-blend.js'
import { checkPattern } from './modifier-fields.js'
import { fraction, mix, tint, warp } from './patterns.js'
import type { Sample, Sampler } from './surface.js'

type Point = readonly [number, number]
export type CoordinateModifier = { channel?: MaterialChannel } & (
  | { type: 'mapping'; scale: Point; offset: Point; rotation: number }
  | { type: 'warp'; period: number; seed: number; strength: number }
  | { type: 'mirror'; axis: 'u' | 'v' | 'both' }
  | { type: 'polar'; scale: number; turns: number; rotation: number }
)

function mirror(value: number) {
  return 1 - Math.abs(2 * fraction(value) - 1)
}

function remap(sample: Sampler, modifier: CoordinateModifier): Sampler {
  switch (modifier.type) {
    case 'mapping': {
      const { scale, offset, rotation } = modifier
      if (scale.length !== 2 || offset.length !== 2 || ![...scale, ...offset, rotation].every(Number.isFinite)) {
        throw new RangeError('Expected finite scale, offset and rotation.')
      }
      return transform(sample, { scale: [...scale], offset: [...offset], rotation })
    }
    case 'warp': {
      const { period, seed, strength } = modifier
      checkPattern(period, seed)
      if (!Number.isFinite(strength)) throw new RangeError('Expected finite warp strength.')
      return (u, v, i) => sample(...warp(u, v, period, seed, strength), i)
    }
    case 'mirror': {
      const { axis } = modifier
      if (!['u', 'v', 'both'].includes(axis)) throw new RangeError('Unknown mirror axis.')
      return (u, v, i) => sample(axis === 'v' ? u : mirror(u), axis === 'u' ? v : mirror(v), i)
    }
    case 'polar': {
      const { scale, turns, rotation } = modifier
      if (!Number.isFinite(scale) || !Number.isSafeInteger(turns) || !Number.isFinite(rotation)) {
        throw new RangeError('Expected finite polar scale, rotation and integer turns.')
      }
      return (u, v, i) => {
        const x = fraction(u) - .5, y = fraction(v) - .5
        return sample(2 * scale * Math.hypot(x, y), (turns * Math.atan2(y, x) + rotation) / (2 * Math.PI), i)
      }
    }
  }
}

const scalarKeys = ['height', 'roughness', 'metalness', 'occlusion', 'alpha', 'emission'] as const

/** The common full-strength case needs just one sample at the new coordinates. */
export function coordinates(sample: Sampler, node: CoordinateModifier & Modulation): Sampler {
  const transformed = remap(sample, node)
  const weight = coverage(node), op = operator(node.blend)
  const key = node.channel === undefined ? undefined : channel(node.channel)
  if (!key && !node.mask && (node.opacity ?? 1) === 1 && (node.blend ?? 'normal') === 'normal') return transformed
  return (u, v, i) => {
    const p = sample(u, v, i)
    const t = weight(p, u, v)
    if (!t) return p
    const other = transformed(u, v, i)
    const result: Sample = { ...p }
    if (!key || key === 'color') result.color = blendColor(p.color, other.color, op, t)
    for (const k of scalarKeys) {
      if (key ? k !== key : p[k] === undefined && other[k] === undefined) continue
      const a = read(p, k)
      result[k] = mix(a, op(a, read(other, k)), t)
    }
    if (!key && (p.emissionTint || other.emissionTint)) {
      result.emissionTint = tint(p.emissionTint ?? p.color, other.emissionTint ?? other.color, t)
    }
    return result
  }
}

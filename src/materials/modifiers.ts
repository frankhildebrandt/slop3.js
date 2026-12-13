import type { DetailField } from './detail-fields.js'
import { heightFilter, type HeightFilter } from './height-filters.js'
import { blendColor, channel, coverage, levels, operator, read, write, type MaterialChannel, type Modulation } from './modifier-blend.js'
import { colorAdjustment, gradient } from './modifier-colors.js'
import { grayscale, textureField, unit, type TextureSource } from './modifier-fields.js'
import { plane } from './modifier-grid.js'
import { coordinates, type CoordinateModifier } from './modifier-uv.js'
import { clamp, mix, smooth } from './patterns.js'
import type { RGB, Sample, Sampler } from './surface.js'

export type { MaterialChannel, ModifierMask, BlendMode } from './modifier-blend.js'
export type { TextureSource } from './modifier-fields.js'

type Filter = { input?: MaterialChannel } & (
  | HeightFilter
  | { type: 'levels'; low: number; high: number }
  | { type: 'terrace'; steps: number; softness: number }
  | { type: 'route'; low: number; high: number }
)
type Scalar = { channel?: MaterialChannel } & (Filter | DetailField | { type: 'mix'; source: TextureSource; amount: number })

/**
 * Scalar filters read input and write channel, both defaulting to height. Colors use sRGB bytes.
 * Masks read the incoming material. Blend operations precede opacity and mask interpolation.
 * Coordinate steps affect all channels unless a channel is selected. Angles are in radians.
 */
export type MaterialModifier = Modulation & (
  | Scalar
  | CoordinateModifier
  | { type: 'ramp'; input?: MaterialChannel; stops: readonly { at: number; color: RGB }[] }
  | { type: 'colorAdjust'; hue: number; saturation: number; brightness: number }
  | { type: 'surface'; roughness: number; metalness: number; relief: number }
)

function terrace(steps: number, softness: number) {
  if (!Number.isSafeInteger(steps) || steps < 2) throw new RangeError('Expected at least two terrace steps.')
  const low = .5 - unit(softness) / 2, high = 1 - low
  return (value: number) => {
    const x = value * (steps - 1)
    if (!softness) return Math.round(x) / (steps - 1)
    const base = Math.floor(x)
    return (base + smooth(low, high, x - base)) / (steps - 1)
  }
}

type ScalarEffect = (p: Sample, u: number, v: number) => number

function effect(sample: Sampler, node: Scalar, resolution: number): ScalarEffect {
  const input = channel('input' in node ? node.input ?? 'height' : 'height')
  switch (node.type) {
    case 'mix': case 'cracks': case 'scratches': case 'grain': case 'scatter': {
      const field = textureField(node.type === 'mix' ? node.source : node)
      return (_, u, v) => field(u, v)
    }
    case 'route': {
      const low = unit(node.low), high = unit(node.high)
      return p => mix(low, high, read(p, input))
    }
    case 'levels': case 'terrace': {
      const fn = node.type === 'levels' ? levels(node.low, node.high) : terrace(node.steps, node.softness)
      return p => fn(read(p, input))
    }
    case 'bevel': case 'directionalBlur': case 'slopeBlur': case 'curvature': {
      const grid = plane(sample, input, resolution)
      const filter = heightFilter(node, grid)
      if (filter === grid) return p => read(p, input)
      return (_, u, v) => filter(u, v)
    }
    default: throw new RangeError('Unknown material modifier.')
  }
}

function apply(sample: Sampler, node: MaterialModifier, resolution: number): Sampler {
  if (node.enabled === false) return sample
  switch (node.type) {
    case 'mapping': case 'warp': case 'polar': case 'mirror': return coordinates(sample, node)
  }

  const weight = coverage(node, node.type === 'mix' ? node.amount : 1)
  let op = operator(node.blend)
  let paint: (p: Sample, t: number, u: number, v: number) => Sample
  switch (node.type) {
    case 'ramp': {
      const color = gradient(node.stops), input = channel(node.input ?? 'height')
      paint = (p, t) => ({ ...p, color: blendColor(p.color, color(read(p, input)), op, t) })
      break
    }
    case 'colorAdjust': {
      const adjust = colorAdjustment(node.hue, node.saturation, node.brightness)
      paint = (p, t) => ({ ...p, color: blendColor(p.color, adjust(p.color), op, t) })
      break
    }
    case 'surface': {
      const { roughness, metalness, relief } = node
      unit(roughness)
      unit(metalness)
      if (!Number.isFinite(relief) || relief < 0) throw new RangeError('Expected nonnegative finite relief.')
      paint = (p, t) => ({
        ...p,
        height: mix(p.height, op(p.height, clamp(p.height * relief)), t),
        roughness: mix(p.roughness, op(p.roughness, roughness), t),
        metalness: mix(p.metalness ?? 0, op(p.metalness ?? 0, metalness), t),
      })
      break
    }
    default: {
      const key = channel(node.channel ?? 'height')
      if (!node.blend) {
        if (node.type === 'scratches' || node.type === 'cracks') op = operator('subtract')
        if (node.type === 'scatter') op = operator('add')
        if (node.type === 'grain') op = operator('overlay')
      }
      const evaluate = effect(sample, node, resolution)
      paint = (p, t, u, v) => write(p, key, evaluate(p, u, v), op, t)
    }
  }
  return (u, v, i) => {
    const p = sample(u, v, i)
    const t = weight(p, u, v)
    return t ? paint(p, t, u, v) : p
  }
}

/**
 * Snapshot an ordered recipe as a sampler. Built-in sources start with matching grayscale and height.
 * Neighborhood filters lazily cache one wrapped square input plane each, at the given resolution.
 * Custom samplers must be pure, including when sampled at the filter grid's texel centers.
 */
export function materialChain(source: TextureSource | Sampler, modifiers: readonly MaterialModifier[],
  { resolution = 256 }: { resolution?: number } = {}): Sampler {
  if (!Number.isSafeInteger(resolution) || resolution < 1 || resolution > 4096) {
    throw new RangeError('Expected an integer filter resolution from 1 to 4096.')
  }
  const base = typeof source === 'function' ? source : grayscale(source)
  return modifiers.reduce((sample, node) => apply(sample, node, resolution), base)
}

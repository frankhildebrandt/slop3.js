import { textureField, unit, type TextureSource } from './modifier-fields.js'
import { clamp, mix } from './patterns.js'
import type { RGB, Sample } from './surface.js'

export type MaterialChannel = 'color' | 'height' | 'roughness' | 'metalness' | 'occlusion' | 'emission' | 'alpha'
export type BlendMode = 'normal' | 'multiply' | 'screen' | 'overlay' | 'add' | 'subtract' | 'min' | 'max'

/** Read the incoming sample or an independent procedural field. Reverse the limits to invert coverage. */
export interface ModifierMask {
  source: MaterialChannel | TextureSource
  low?: number
  high?: number
}

export interface Modulation {
  enabled?: boolean
  opacity?: number
  blend?: BlendMode
  mask?: ModifierMask
}

export type Operator = (a: number, b: number) => number
const modes: Record<BlendMode, Operator> = {
  normal: (_, b) => b,
  multiply: (a, b) => a * b,
  screen: (a, b) => 1 - (1 - a) * (1 - b),
  overlay: (a, b) => a < .5 ? 2 * a * b : 1 - 2 * (1 - a) * (1 - b),
  add: (a, b) => Math.min(1, a + b),
  subtract: (a, b) => Math.max(0, a - b),
  min: Math.min,
  max: Math.max,
}

export function operator(mode: BlendMode = 'normal') {
  if (!Object.hasOwn(modes, mode)) throw new RangeError('Unknown blend mode.')
  return modes[mode]
}

export function channel(key: MaterialChannel) {
  switch (key) {
    case 'height': case 'roughness': case 'metalness': case 'occlusion':
    case 'emission': case 'alpha': case 'color': return key
    default: throw new RangeError('Unknown material channel.')
  }
}

/** Match the baker's defaults. Scalar reads of color use luma in sRGB space. */
export function read(p: Sample, key: MaterialChannel) {
  if (key === 'color') return (.2126 * p.color[0] + .7152 * p.color[1] + .0722 * p.color[2]) / 255
  return p[key] ?? (key === 'alpha' || key === 'occlusion' ? 1 : 0)
}

export function levels(low: number, high: number) {
  if (!Number.isFinite(low) || !Number.isFinite(high)) throw new RangeError('Expected finite levels.')
  if (low === high) return (value: number) => Number(value >= low)
  return (value: number) => clamp((value - low) / (high - low))
}

export function coverage({ mask, opacity = 1 }: Modulation, amount = 1) {
  const weight = unit(opacity) * unit(amount)
  if (!mask) return () => weight
  const remap = levels(mask.low ?? 0, mask.high ?? 1)
  if (typeof mask.source === 'string') {
    const key = channel(mask.source)
    return (p: Sample) => weight * remap(read(p, key))
  }
  const field = textureField(mask.source)
  return (_: Sample, u: number, v: number) => weight * remap(field(u, v))
}

export function blendColor(a: RGB, b: RGB, op: Operator, weight: number): RGB {
  if (weight === 1 && op === modes.normal) return b
  const component = (i: number) => mix(a[i], 255 * op(a[i] / 255, b[i] / 255), weight)
  return [component(0), component(1), component(2)]
}

export function write(p: Sample, key: MaterialChannel, value: number, op: Operator, weight: number): Sample {
  if (key === 'color') {
    const gray = value * 255
    return { ...p, color: blendColor(p.color, [gray, gray, gray], op, weight) }
  }
  const base = read(p, key)
  const result = mix(base, op(base, value), weight)
  if (key === 'height') return { ...p, height: result }
  return { ...p, [key]: result }
}

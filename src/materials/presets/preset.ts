import { tint } from '../patterns.js'
import type { RGB, Sample, Sampler } from '../surface.js'

export interface PresetOptions {
  seed?: number
  /** Number of repeats in both UV directions. Use positive integers to keep the seams periodic. */
  scale?: number
  /** Endpoints of the base sRGB palette, in bytes. */
  dark?: RGB
  light?: RGB
}

type Shader = (u: number, v: number, seed: number, tone: (value: number) => RGB) => Sample

/** Bind a palette once so sampling needs no settings lookup. */
export function preset(options: PresetOptions, low: RGB, high: RGB, shader: Shader): Sampler {
  const { seed = 0, scale = 1, dark = low, light = high } = options
  if (!Number.isSafeInteger(seed)) throw new RangeError('Expected an integer seed.')
  if (!Number.isSafeInteger(scale) || scale < 1) throw new RangeError('Expected a positive integer scale.')
  const tone = (value: number) => tint(dark, light, value)
  return (u, v) => shader(u * scale, v * scale, seed, tone)
}

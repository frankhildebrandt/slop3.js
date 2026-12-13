import { clamp, mix, tint } from './patterns.js'
import type { Sampler } from './surface.js'

export type Mask = (u: number, v: number, index: number) => number

/** Layer a masked material over another. Partial coverage blends all channels in straight alpha. */
export function layer(base: Sampler, top: Sampler, mask: Mask | number = 1): Sampler {
  return (u, v, i) => {
    const weight = clamp(typeof mask === 'number' ? mask : mask(u, v, i))
    if (!weight) return base(u, v, i)
    const b = top(u, v, i)
    const coverage = weight * clamp(b.alpha ?? 1)
    if (coverage === 1) return b
    const a = base(u, v, i)
    if (!coverage) return a
    const alpha = coverage + clamp(a.alpha ?? 1) * (1 - coverage)
    const t = coverage / alpha
    const emission = mix(a.emission ?? 0, b.emission ?? 0, t)
    return {
      color: tint(a.color, b.color, t), alpha,
      height: mix(a.height, b.height, t), roughness: mix(a.roughness, b.roughness, t),
      metalness: mix(a.metalness ?? 0, b.metalness ?? 0, t),
      occlusion: mix(a.occlusion ?? 1, b.occlusion ?? 1, t), emission,
      emissionTint: emission ? tint(a.emissionTint ?? a.color, b.emissionTint ?? b.color,
        (b.emission ?? 0) * t / emission) : undefined,
    }
  }
}

/** Apply scale, rotation in radians and translation around the tile center before sampling. */
export function transform(sample: Sampler, { scale = [1, 1], offset = [0, 0], rotation = 0 }: {
  scale?: readonly [number, number]
  offset?: readonly [number, number]
  rotation?: number
}): Sampler {
  const c = Math.cos(rotation), s = Math.sin(rotation)
  return (u, v, i) => {
    const x = (u - .5) * scale[0], y = (v - .5) * scale[1]
    return sample(c * x - s * y + .5 + offset[0], s * x + c * y + .5 + offset[1], i)
  }
}

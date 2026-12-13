import { hashAt } from './hash.js'
import type { RGB } from './surface.js'

export type { RGB, Sample } from './surface.js'
export { addGrain } from './grain.js'
export { hashAt }

export const wrap = (coordinate: number, period = 1) => ((coordinate % period) + period) % period
export const clamp = (value: number) => Math.min(1, Math.max(0, value))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const fraction = (value: number) => value - Math.floor(value)

export function smooth(low: number, high: number, value: number) {
  const t = clamp((value - low) / (high - low))
  return t * t * (3 - 2 * t)
}

export function tint(a: RGB, b: RGB, value: number): RGB {
  const t = clamp(value)
  return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
}

export const shade = ([r, g, b]: RGB, amount: number): RGB => [r + amount, g + amount, b + amount]
export const hexColor = (color: string): RGB => [
  Number.parseInt(color.slice(1, 3), 16), Number.parseInt(color.slice(3, 5), 16), Number.parseInt(color.slice(5, 7), 16),
]

const lattice = (x: number, y: number, seed: number) => hashAt(x, y, 0, seed)


/** Sample a value-noise lattice with a constant period in tile coordinates. */
export function field(u: number, v: number, width: number, height: number, seed: number, at = lattice) {
  const x = Math.floor(u * width)
  const y = Math.floor(v * height)
  const sx = smooth(0, 1, fraction(u * width))
  const sy = smooth(0, 1, fraction(v * height))
  const x0 = wrap(x, width)
  const x1 = wrap(x + 1, width)
  const y0 = wrap(y, height)
  const y1 = wrap(y + 1, height)
  return mix(mix(at(x0, y0, seed), at(x1, y0, seed), sx),
    mix(at(x0, y1, seed), at(x1, y1, seed), sx), sy)
}

export function cells(u: number, v: number, count: number, seed: number) {
  const x = u * count
  const y = v * count
  let nearest = Infinity
  let second = Infinity
  let id = 0
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const cx = Math.floor(x) + dx
      const cy = Math.floor(y) + dy
      const ix = wrap(cx, count)
      const iy = wrap(cy, count)
      const ox = x - cx - mix(.15, .85, hashAt(ix, iy, 0, seed))
      const oy = y - cy - mix(.15, .85, hashAt(ix, iy, 1, seed))
      const distance = ox * ox + oy * oy
      if (distance < nearest) {
        second = nearest
        nearest = distance
        id = hashAt(ix, iy, 2, seed)
      } else if (distance < second) second = distance
    }
  }
  return { radius: Math.sqrt(nearest), boundary: Math.sqrt(second) - Math.sqrt(nearest), id }
}

export const noise = (u: number, v: number, period: number, seed: number) => field(u, v, period, period, seed)

/** Normalized fractal Brownian motion. Integer periods keep every octave tileable. */
export function fbm(u: number, v: number, period: number, seed: number, octaves = 5, gain = .5) {
  if (!Number.isInteger(octaves) || octaves < 1 || octaves > 24 || !(gain >= 0 && gain <= 1)) {
    throw new RangeError('Expected 1–24 octaves and a gain between zero and one.')
  }
  let total = 0, weight = 1, sum = 0
  for (let i = 0; i < octaves; i++) {
    sum += noise(u, v, period, seed + i * 17) * weight
    total += weight
    weight *= gain
    period *= 2
  }
  return sum / total
}

/** Displace coordinates with two independent, repeating fields. Strength is in texture repeats. */
export function warp(u: number, v: number, period: number, seed: number, strength: number): [number, number] {
  return [u + (noise(u, v, period, seed) - .5) * strength, v + (noise(u, v, period, seed + 1) - .5) * strength]
}

/** Interpolate a sequence of evenly spaced colors at a clamped scalar value. */
export function ramp(colors: readonly RGB[], value: number): RGB {
  if (colors.length < 2) throw new RangeError('A color ramp needs at least two stops.')
  const at = clamp(value) * (colors.length - 1)
  const left = Math.min(Math.floor(at), colors.length - 2)
  return tint(colors[left], colors[left + 1], at - left)
}

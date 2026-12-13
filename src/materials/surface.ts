import { mix, wrap } from './patterns.js'

/** Red, green and blue in sRGB byte units. All other sample channels use unit values. */
export type RGB = readonly [number, number, number]
export interface Sample {
  color: RGB
  height: number
  roughness: number
  alpha?: number
  emission?: number
  emissionTint?: RGB
  metalness?: number
  occlusion?: number
}

/** Evaluate a pure material at a texel center. Index is row-major in the full image. */
export type Sampler = (u: number, v: number, index: number) => Sample

/** Editable color, relief, roughness and emission channels for a single atlas tile. */
export interface Surface {
  width: number
  height: number
  colors: Uint8ClampedArray
  heights: Float32Array
  roughness: Uint8ClampedArray
  emission: Uint8ClampedArray
  emissionTint?: RGB
}

export function checkSize(width: number, height: number) {
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width < 1 || height < 1 ||
      !Number.isSafeInteger(width * height * 4)) throw new RangeError('Expected positive integer image dimensions.')
}

/** Wrap an integer texel coordinate onto a repeating image. */
export function pixel(x: number, y: number, width: number, height = width) {
  return wrap(x, width) + wrap(y, height) * width
}

/** Keep floating point heights for later brush edits and relief generation. */
export function paintSurface(sample: Sampler, width: number, height = width): Surface {
  checkSize(width, height)
  const count = width * height
  const colors = new Uint8ClampedArray(count * 4)
  const heights = new Float32Array(count)
  const roughness = new Uint8ClampedArray(count)
  const emission = new Uint8ClampedArray(count)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = x + y * width
      const value = sample((x + .5) / width, (y + .5) / height, index)
      const offset = index * 4
      colors[offset] = value.color[0]
      colors[offset + 1] = value.color[1]
      colors[offset + 2] = value.color[2]
      colors[offset + 3] = (value.alpha ?? 1) * 255
      heights[index] = value.height
      roughness[index] = value.roughness * 255
      emission[index] = (value.emission ?? 0) * 255
    }
  }
  return { width, height, colors, heights, roughness, emission }
}

/** Apply a color and height dab over an editable tile using straight alpha. */
export function blend(surface: Surface, index: number, color: RGB, height: number, coverage: number) {
  if (coverage <= 0) return
  coverage = Math.min(1, coverage)
  const offset = index * 4
  const alpha = surface.colors[offset + 3] / 255
  const nextAlpha = alpha * (1 - coverage) + coverage
  const strength = coverage / nextAlpha
  for (let channel = 0; channel < 3; channel++) {
    surface.colors[offset + channel] = mix(surface.colors[offset + channel], color[channel], strength)
  }
  surface.colors[offset + 3] = nextAlpha * 255
  surface.heights[index] = mix(surface.heights[index], height, strength)
}

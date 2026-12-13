import { wrap } from './patterns.js'
import { checkSize, type Sample, type Sampler } from './surface.js'

/** Accept ImageData or a plain decoded RGBA8 buffer without importing browser or renderer types. */
export interface ColorImage {
  width: number
  height: number
  data: Uint8ClampedArray | Uint8Array
}

/** Sample an RGBA image with alpha-weighted bilinear filtering. Use 'decal' to leave the outside transparent. */
export function imageLayer({ width, height, data }: ColorImage, material: Partial<Omit<Sample, 'color' | 'alpha'>> = {},
  edge: 'repeat' | 'decal' = 'repeat'): Sampler {
  checkSize(width, height)
  if (data.length !== width * height * 4) throw new RangeError('Expected RGBA8 pixels.')
  const surface = { height: 0, roughness: .5, ...material }
  return (u, v) => {
    const x = u * width - .5, y = v * height - .5
    const left = Math.floor(x), top = Math.floor(y)
    let red = 0, green = 0, blue = 0, alpha = 0
    for (let dy = 0; dy < 2; dy++) {
      for (let dx = 0; dx < 2; dx++) {
        const row = top + dy, col = left + dx
        if (edge === 'decal' && (row < 0 || row >= height || col < 0 || col >= width)) continue
        const i = (wrap(row, height) * width + wrap(col, width)) * 4
        const weight = (1 - Math.abs(x - col)) * (1 - Math.abs(y - row)) * data[i + 3]
        red += data[i] * weight
        green += data[i + 1] * weight
        blue += data[i + 2] * weight
        alpha += weight
      }
    }
    return { ...surface, color: alpha ? [red / alpha, green / alpha, blue / alpha] : [0, 0, 0], alpha: alpha / 255 }
  }
}

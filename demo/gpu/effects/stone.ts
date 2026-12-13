import { stoneTile } from '../../../examples/webgpu-parallax.js'
import { sampleTexture } from './common.js'

/** Periodic beveled stones. Continue the pattern through the guard band on all four sides. */
export function texture(device: GPUDevice) {
  const { size, tile, gutter } = stoneTile
  const bytes = new Uint8Array(size * size * 4)
  const wrap = (i: number) => ((i - gutter + tile) % tile) / tile
  const fract = (x: number) => x - Math.floor(x)
  const rand = (x: number, y: number) => fract(Math.sin(14.83 * x + 93.17 * y) * 45833.72)
  for (let y = 0; y < size; y++) {
    const v = wrap(y) * 8
    for (let x = 0; x < size; x++) {
      const u = wrap(x) * 4 + .5 * (Math.floor(v) % 2)
      const i = (y * size + x) * 4
      const stone = rand(Math.floor(u) % 4, Math.floor(v))
      const grit = rand(wrap(x), wrap(y))
      const scar = Math.sin(u * 25 + 2 * Math.sin(v * 16)) * Math.cos(v * 36 + u * 28)
      const seam = Math.min(1 - Math.abs(2 * fract(u) - 1), .5 - Math.abs(fract(v) - .5))
      const height = Math.min(1, Math.max(0, (seam - .014 + scar * .007) * 14))
      const value = (.11 + .89 * height) * (98 + 42 * stone + 38 * grit + 22 * scar)
      bytes[i] = value * 1.03
      bytes[i + 1] = value * .91
      bytes[i + 2] = value * .84
      bytes[i + 3] = 128 + 127 * height * (.72 + .15 * stone + .08 * grit + .045 * scar)
    }
  }
  return sampleTexture(device, bytes, size)
}

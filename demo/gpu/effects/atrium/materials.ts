import { sampleTexture } from '../common.js'
import { noise } from '../field.js'

const fract = (n: number) => n - Math.floor(n)
const interior = (i: number, size: number, padding: number) => fract((i + .5 - padding) / size)

/** A square ceramic atlas with a continuous wrap into each four-pixel border. */
export function ceramic(device: GPUDevice) {
  const pixels = new Uint8Array(256 ** 2 * 4)
  for (let i = 0; i < 256 ** 2; i++) {
    const x = i % 256, y = i >> 8
    const u = interior(x % 128, 120, 4) - .5
    const v = interior(y % 128, 120, 4) - .5
    const a = Math.max(Math.abs(u), Math.abs(v))
    const b = (Math.abs(u) + Math.abs(v)) * Math.SQRT1_2
    const side = Math.min(a, b), radius = Math.hypot(u, v)
    const blue = x < 128 ? [10, 47, 74] : [8, 108, 111]
    const gold = [226, 141, 46], white = [246, 204, 138]
    const line = Math.abs(side - .31) < .019 || Math.abs(radius - .17) < .016 || Math.abs(a - .454) < .011
    const petals = radius < .107 + .04 * Math.cos(Math.atan2(v, u) * 8)
    let color = a > .483 ? [43, 23, 15] : line || petals ? gold : side < .31 ? blue : white
    if (y >= 128 && a <= .483) color = b < .17 || line ? gold : b > .51 ? blue : white
    const glaze = .71 + .28 * noise(x / 5, y / 5, 512)
    pixels.set([...color.map(v => v * glaze), 255], i * 4)
  }
  return sampleTexture(device, pixels, 256)
}

/** Brightness, slopes and roughness for a single repeatable plaster tile plus its lookup. */
export function plasterMap(device: GPUDevice) {
  const side = 288
  const pixels = new Uint8Array(side * side * 4)
  const relief = (x: number, y: number) => {
    const u = interior(x, 128, 8), v = interior(y, 128, 8)
    return .28 * noise(u*8,v*8,8) + .38 * noise(u*32,v*32,32) + .34 * noise(u*96,v*96,96)
  }
  for (let y = 0; y < 144; y++) {
    for (let x = 0; x < 144; x++) {
      const h = relief(x, y)
      pixels.set([68 + 120 * h, 128 + 121 * (h - relief(x+1,y)), 128 + 121 * (h - relief(x,y+1)), 87 + h * 123],
        (y * side + 144 + x) * 4)
    }
  }
  pixels[3] = 1
  return sampleTexture(device, pixels, side)
}

import { read, type MaterialChannel } from './modifier-blend.js'
import { fraction, mix } from './patterns.js'
import type { Sampler } from './surface.js'

/** Cache one input plane per neighborhood filter so stacking filters never multiplies their tap counts. */
export function plane(sample: Sampler, input: MaterialChannel, size: number) {
  let pixels: Float32Array | undefined
  function rasterize() {
    const data = new Float32Array(size * size)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const index = y * size + x
        data[index] = read(sample((x + .5) / size, (y + .5) / size, index), input)
      }
    }
    return data
  }

  return (u: number, v: number) => {
    const data = pixels ??= rasterize()
    const x = fraction(u) * size - .5, y = fraction(v) * size - .5
    const ix = Math.floor(x), iy = Math.floor(y)
    const x0 = ix < 0 ? size - 1 : ix, x1 = x0 + 1 === size ? 0 : x0 + 1
    const y0 = (iy < 0 ? size - 1 : iy) * size, y1 = iy + 1 === size ? 0 : (iy + 1) * size
    return mix(mix(data[y0 + x0], data[y0 + x1], x - ix), mix(data[y1 + x0], data[y1 + x1], x - ix), y - iy)
  }
}

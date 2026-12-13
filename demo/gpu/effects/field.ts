import { sampleTexture } from './common.js'

/** Periodic value noise for the low cloud field and volcanic height map. */
export function noise(x: number, y: number, period: number) {
  const tx = Math.floor(x), ty = Math.floor(y)
  const a = x - tx, b = y - ty
  const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b)
  const seed = (i: number, j: number) => {
    let h = Math.imul((i + period) % period, 1664525) ^ Math.imul((j + period) % period, 1013904223)
    h = Math.imul(h ^ h >>> 16, 0x7feb352d)
    h = Math.imul(h ^ h >>> 15, 0x846ca68b)
    return ((h ^ h >>> 16) >>> 0) / 4294967296
  }
  const row = (j: number) => seed(tx, j) * (1 - u) + seed(tx + 1, j) * u
  return row(ty) * (1 - v) + row(ty + 1) * v
}

export function billows(device: GPUDevice) {
  const side = 256
  const data = new Uint8Array(side * side * 4)
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      let density = 0
      for (let n = 8, w = .52; n <= side; n *= 2, w *= .5) density += w * noise(x * n / side, y * n / side, n)
      data[(x + y * side) * 4] = Math.min(255, density * 255)
    }
  }
  return sampleTexture(device, data, side)
}

/** Height and habitat maps are read with textureLoad, without float filtering. */
export function field(device: GPUDevice, size: number, values: Float32Array<ArrayBuffer>) {
  const texture = device.createTexture({
    format: 'rgba32float', size: [size, size], usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
  })
  device.queue.writeTexture({ texture }, values, { bytesPerRow: size * 16 }, [size, size])
  return texture
}

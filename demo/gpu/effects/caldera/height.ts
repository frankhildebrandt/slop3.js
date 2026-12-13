import { sampleTexture } from '../common.js'
import { noise } from '../field.js'

const side = 257
const clamp = (x: number) => Math.min(1, Math.max(0, x))

/** Pack metre heights as RG8, lava coverage as B and weathering as A. */
export function volcano(device: GPUDevice) {
  const pixels = new Uint8Array(side * side * 4)
  for (let j = 0; j < side; j++) {
    for (let i = 0; i < side; i++) {
      const x = i * 2 - 256, z = j * 2 - 220
      const layer = (scale: number) => noise(i / scale, j / scale, 512)
      const broad = layer(24), fine = layer(2), grit = layer(.86)
      const warp = (layer(7) - .5) * 8 + (fine - .5) * 3
      const radius = Math.hypot(x, z)
      const theta = Math.atan2(x, z)
      const ridge = Math.cos(19 * theta + .08 * warp + .047 * radius)
      const r = radius + (broad - .5) * 21 + warp + ridge * 3
      const cone = 113 * clamp((153 - Math.max(16, r)) / 137) ** 1.56
      const shelf = 34 * clamp((Math.abs(x) - 74) / 46) * (.1 + .9 * layer(18))
      const crater = 29 * clamp((18 - radius) / 9)
      const rock = (layer(4) * .6 + fine * .4 - .5) * 9 + grit * 2
      const canyon = Math.abs(x + 12 * Math.sin(z * .067) + 5 * Math.sin(z * .22) + warp)
      const stream = clamp(1.4 - canyon / (2 + Math.max(z, 0) * .055)) * clamp((z - 8) / 6)
      const seam = Math.abs(Math.sin(theta * 6 + .048 * radius + warp * .095))
      const branch = clamp(1.32 - seam * 4.75) * clamp((138 + warp - radius) / 42)
      const heat = Math.max(stream, branch, clamp((19 - radius + warp) / 6))
      const ledge = Math.max(0, 14 * (layer(10) - .3) + 8 * broad + rock) * clamp(radius / 112)
      const height = Math.round(Math.max(0, cone + shelf - crater + ledge + rock*.54 - heat*3) + 16)
      pixels.set([height & 255, height >> 8, heat * 255, grit * 255], (j * side + i) * 4)
    }
  }
  return sampleTexture(device, pixels, side)
}

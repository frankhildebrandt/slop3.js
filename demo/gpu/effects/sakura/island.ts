import { terrainMesh } from 'slop3.js/terrain/mesh'
import { surfaceMap } from 'slop3.js/terrain/surface-map'

const radius = 64
const side = radius * 2 + 1

/** Carve branching channels into a cone and keep the submerged cells out of the vertex stream. */
export function island() {
  const heights = new Int16Array(side * side)
  const snow = new Uint8Array(heights.length)
  for (let i = 0; i < heights.length; i++) {
    const x = (i % side - radius) / radius, z = (Math.floor(i / side) - radius) / radius
    const r = Math.hypot(x, z), a = Math.atan2(z, x)
    const fissure = Math.sin(19 * a + Math.sin(22 * r + a * 4) + .46 * Math.sin(47 * r + 7 * a))
    const branch = Math.sin(37 * a - r * 13 + Math.cos(31 * r + a * 3))
    const snowpack = Math.max(0, 1 - Math.abs(fissure) * 2.6, .76 - Math.abs(branch) * 4)
    const rock = .031 * Math.sin(9 * a) + .022 * Math.cos(14 * a + r * 7) + .009 * Math.sin(36 * a + r * 18)
    const rim = .079 + .005 * Math.sin(a * 5)
    const slope = .614 * Math.exp(-2.21 * (r - rim)) - .082 + rock * Math.min(1, r * 3) * (1 - r)
    heights[i] = Math.round(512 * (r < rim ? .532 + .005 * Math.sin(a * 3) : slope - .006 * snowpack))
    snow[i] = Math.round(255 * (r < rim + .017 ? 1 : snowpack * Math.min(1, Math.max(0, 1.58 - r * 1.73))))
  }
  const grid = { heights, rows: side, side, step: 1 }
  const map = surfaceMap(grid, { base: -128, paint(i, rgba, j) { rgba[j] = snow[i] } })
  const { positions, indices } = terrainMesh(grid, {
    origin: [-radius, -radius], floor: 0,
    refine: (a, b, c, d, center) => center > 62 || Math.max(a, b, c, d) - Math.min(a, b, c, d) > 16,
  })
  const vertices = indices.length, size = Math.ceil(Math.sqrt(vertices))
  const pixels = new Float32Array(size * size * 4)
  for (const [i, id] of indices.entries()) {
    const x = positions[id * 3], z = positions[id * 3 + 2]
    const sample = x + radius + (z + radius) * side
    pixels[i * 4] = x / radius
    pixels[i * 4 + 1] = positions[id * 3 + 1] / 512
    pixels[i * 4 + 2] = z / radius
    pixels[i * 4 + 3] = map.albedo[sample * 4] / 255
  }
  return { vertices, size, pixels }
}

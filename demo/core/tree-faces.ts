import type { Point } from '../drawing.js'
import { polygon } from '../terrain/drawing.js'

type Vertex = [x: number, y: number, depth: number]
type Geometry = { positions: Float32Array, colors: Float32Array }

/** Light the unindexed canopy triangles in view space and preserve the original vertex colors. */
export function paintTree(ctx: CanvasRenderingContext2D, geometry: Geometry, view: (index: number) => Vertex) {
  const { positions, colors } = geometry
  const faces = []
  for (let i = 0; i < positions.length; i += 9) {
    const a = view(i), b = view(i + 3), c = view(i + 6)
    const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2]
    const u = c[0] - a[0], v = c[1] - a[1], w = c[2] - a[2]
    const nx = z * v - y * w, ny = w * x - z * u, nz = y * u - x * v
    const light = Math.max(0, (-.7 * nx - .67 * ny + .22 * nz) / (Math.hypot(nx, ny, nz) || 1))
    const rgb = [0, 1, 2].map(j => {
      const color = (colors[i + j] + colors[i + j + 3] + colors[i + j + 6]) / 3
      return Math.round(242 * Math.sqrt(color * (.17 + light)) + (2 - j) * 28 * light)
    })
    const points = [a, b, c].map(([x, y]): Point => [x, y])
    faces.push({ points, depth: a[2] + b[2] + c[2], ink: 'rgb(' + rgb.join(',') + ')' })
  }
  for (const { points, ink } of faces.sort((a, b) => a.depth - b.depth)) {
    polygon(ctx, points, ink, '#e4fff94f', .9)
  }
}

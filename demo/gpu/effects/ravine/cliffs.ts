import { blendGrid } from 'slop3.js/terrain/blend'
import { edgeHeight, terrainEdges } from 'slop3.js/terrain/edges'
import { terrainMesh } from 'slop3.js/terrain/mesh'
import { stitchEdge } from 'slop3.js/terrain/skirts'

export const size = 17
export const span = size * size - 1

/** Read a sparse skyline, blend towards the gorge, then close the cliff down to the river. */
export function cliffs(summits: number, hills: number) {
  const pixels = new Float32Array(size * size * 4)
  const side = span / 8 + 1
  const heights = Int16Array.from({ length: side * 3 }, (_, i) => {
    const t = i % side / (side - 1)
    return 510 + 130 * Math.sin(t * 17) + 64 * Math.cos(47 * t) + summits * (237 + 130 * Math.sin(t * 31))
  })
  const grid = { side, rows: 3, step: 8, heights }
  const edges = terrainEdges(grid, terrainMesh(grid).vertices, span, 0)
  const edge = (x: number) => edgeHeight(edges, x, 0)
  const step = 4
  const points = blendGrid(span, step, (_, dz) => dz < 0 ? 'far' : dz > 0 ? 'near' : 'blend',
    (x, z, weight) => {
      const cliff = 384 + Math.cos(x * .168) * 42 + Math.sin(x * .042) * 84
      const y = cliff + (edge(x) - cliff) * weight + hills * 370 * weight * (1 - weight)
      return { x, y, z }
    })
  const stride = span / step + 1
  const middle = (stride - 1) / 2 * stride
  const write = (x: number, top: number, bottom: number) => {
    const i = middle + Math.floor(x / step), t = x % step / step
    const hill = points[i].y * (1 - t) + points[i + 1].y * t
    pixels.set([edge(x) / 1000, hill / 1000, top / 1000, bottom / 1000], x * 4)
  }
  stitchEdge(points, { span, step, start: stride * (stride - 1) }, () => ({ height: 0 }), ([a, b, c, d]) => {
    write(a.x, d.y, a.y)
    if (b.x === span) write(b.x, c.y, b.y)
  })
  return pixels
}

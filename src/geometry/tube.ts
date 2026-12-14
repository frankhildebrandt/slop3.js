import { perpendicular, unit } from './section-frame.js'
import { checkSections } from './sections.js'

/** Center and half sizes. Extra fields are left to the caller for tint, joints or other channels. */
export type TubeRing = readonly [x: number, y: number, z: number, halfWidth: number, halfDepth: number, ...data: unknown[]]
export interface TubeMesh {
  positions: number[]
  uvs: number[]
  indices: number[]
  seams: number[]
}

/** Append a capped tube with arc-length V coordinates and a duplicate vertex pair for every UV seam. */
export function tube(rings: readonly TubeRing[], sides = 8,
  out: TubeMesh = { positions: [], uvs: [], indices: [], seams: [] }) {
  checkSections(rings.length, sides)
  const start = out.positions.length / 3, stride = sides + 1
  let length = 0
  const rows = rings.map(([x, y, z, rx, ry], i) => {
    if (!Number.isFinite(rx) || !Number.isFinite(ry) || rx < 0 || ry < 0) throw new RangeError('Expected finite nonnegative radii.')
    const prev = rings[Math.max(0, i - 1)], next = rings[Math.min(rings.length - 1, i + 1)]
    if (i) length += Math.hypot(x - prev[0], y - prev[1], z - prev[2])
    const tangent = unit(next[0] - prev[0], next[1] - prev[1], next[2] - prev[2])
    const depth = perpendicular(Math.abs(tangent[0]) > .95 ? [0, 0, 1] : [1, 0, 0], tangent)
    return { x, y, z, rx, ry, length, depth, width: perpendicular(tangent, depth) }
  })
  for (const [row, { x, y, z, rx, ry, length: distance, width, depth }] of rows.entries()) {
    const first = start + row * stride
    out.seams.push(first, first + sides)
    for (let side = 0; side <= sides; side++) {
      const u = side / sides, angle = (u - .25) * Math.PI * 2
      const a = rx * Math.cos(angle), b = ry * Math.sin(angle)
      out.positions.push(x + width[0] * a + depth[0] * b, y + width[1] * a + depth[1] * b, z + width[2] * a + depth[2] * b)
      out.uvs.push(u, distance / length)
      if (row && side < sides) {
        const i = first + side
        out.indices.push(i - stride, i, i + 1, i - stride, i + 1, i - stride + 1)
      }
    }
  }
  const last = start + (rings.length - 1) * stride
  for (let i = 1; i < sides - 1; i++) out.indices.push(start, start + i, start + i + 1, last, last + i + 1, last + i)
  return out
}

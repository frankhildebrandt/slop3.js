import type { SurfaceMesh } from 'slop3.js/voxel/surfaces'
import { fitDiagram } from '../core/light-drawing.js'
import { marker } from '../core/route-drawing.js'
import type { Point } from '../drawing.js'
import { polygon, type Context } from '../terrain/drawing.js'

export function wire(ctx: Context, mesh: SurfaceMesh, angle: number, water = false) {
  fitDiagram(ctx)
  const c = Math.cos(angle), s = Math.sin(angle)
  const points: Point[] = [], range: number[] = []
  const { positions, indices } = mesh
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i] - .5, y = positions[i + 1] - .5, z = positions[i + 2] - .5
    const depth = x * s + z * c
    points.push([242 * (x * c - z * s), 105 * depth - 189 * y])
    range.push(depth + .43 * y)
  }
  const tris = Array.from({ length: indices.length / 3 }, (_, i) => {
    const [a,b,c] = indices.subarray(i * 3, i * 3 + 3)
    return { depth: range[a] + range[b] + range[c], ids: [a,b,c] }
  })
  for (const { ids } of tris.sort((a,b) => a.depth - b.depth)) {
    const [a,b,d] = ids.map(i => points[i])
    const n = ids[0] * 3
    if ((b[0] - a[0]) * (d[1] - a[1]) > (b[1] - a[1]) * (d[0] - a[0])) continue
    const shade = 48 + mesh.normals[n + 1] * 21 - mesh.normals[n] * 9
    polygon(ctx, [a,b,d], water ? '#2dd5e687' : 'hsl(166 65% ' + shade + '%)', water ? '#77eaff' : '#142641', 2)
    for (const p of [a,b,d]) marker(ctx, p, 4, '#fff2a6')
  }
}

import type { BufferGeometry } from 'three'
import { drawSections } from '../core/section-mesh.js'

/** Project the same positions and indices that make up the uploaded geometries. */
export function solid(ctx: CanvasRenderingContext2D, parts: BufferGeometry[], hues: number[], radians: number) {
  const points: number[] = [], triangles: number[] = []
  for (const [slot, part] of parts.entries()) {
    const first = points.length / 3, position = part.getAttribute('position')
    for (let i = 0; i < position.count; i++) points.push(position.getX(i), position.getY(i), position.getZ(i))
    const count = part.index?.count ?? position.count
    const index = (i: number) => first + (part.index?.getX(i) ?? i)
    for (let i = 0; i < count; i += 3) triangles.push(index(i), index(i + 1), index(i + 2), slot)
  }
  drawSections(ctx, { points, triangles }, hues, false, radians, true)
  return triangles.length / 4
}

import type { Point3 } from '../frustum.js'
import { checkSections, type MeshTemplate } from './sections.js'

/** Join matching convex XY outlines from back to front. List each outline counterclockwise as seen from +Z. */
export function loftContours(sections: readonly (readonly Point3[])[]): MeshTemplate {
  const sides = sections[0]?.length ?? 0
  checkSections(sections.length, sides)
  const points: number[] = [], triangles: number[] = []
  for (const section of sections) {
    if (section.length !== sides) throw new RangeError('Expected matching vertex counts on all contours.')
    for (const point of section) {
      if (!point.every(Number.isFinite)) throw new RangeError('Expected finite contour coordinates.')
      points.push(...point)
    }
  }
  const front = (sections.length - 1) * sides
  for (let i = 1; i < sides - 1; i++) {
    triangles.push(front, front + i, front + i + 1, 0, 0, i + 1, i, 0)
  }
  for (let row = 0; row < sections.length - 1; row++) {
    for (let side = 0; side < sides; side++) {
      const a = row * sides + side, b = row * sides + (side + 1) % sides
      triangles.push(a, b, b + sides, 0, a, b + sides, a + sides, 0)
    }
  }
  return { points, triangles }
}

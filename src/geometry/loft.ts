import { checkSections, connectSections, type MeshTemplate } from './sections.js'

export type { MeshTemplate } from './sections.js'
export { loftContours } from './loft-contours.js'

/** An elliptical cross-section parallel to the XZ plane. */
export interface Ring {
  y: number
  /** Half width along X and half depth along Z. */
  radius: readonly [x: number, z: number]
  center?: readonly [x: number, z: number]
  /** Palette index of the band from this ring to the next. */
  swatch?: number
}

/** Join rings from bottom to top. Zero radii form a pole. Set open to omit both end caps. */
export function loft(rings: readonly Ring[], sides = 10, capSwatch = 0, open = false): MeshTemplate {
  checkSections(rings.length, sides)
  const points: number[] = []
  for (const { y, radius: [rx, rz], center: [cx, cz] = [0, 0] } of rings) {
    if (rx < 0 || rz < 0 || ![rx, rz, cx, y, cz].every(Number.isFinite)) {
      throw new RangeError('Expected a finite center and nonnegative ring radii.')
    }
    for (let side = 0; side < sides; side++) {
      const angle = side / sides * Math.PI * 2
      points.push(cx + Math.cos(angle) * rx, y, cz + Math.sin(angle) * rz)
    }
  }
  return { points, triangles: connectSections(rings, sides, open ? undefined : [capSwatch, capSwatch]) }
}

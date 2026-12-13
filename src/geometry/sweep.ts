import type { Point3 } from '../frustum.js'
import { checkSections, connectSections, type MeshTemplate } from './sections.js'

export type { MeshTemplate } from './sections.js'

/** Center and half sizes of one elliptical cross-section along a path. */
export interface Station {
  center: Point3
  /** The broad side faces this direction. It must not be parallel to the path tangent. */
  facing: Point3
  width: number
  thickness: number
  /** Palette index of the next band and, at either endpoint, its cap. */
  swatch?: number
}

function unit(x: number, y: number, z: number): Point3 {
  const length = Math.sqrt(x * x + y * y + z * z)
  if (!length || !Number.isFinite(length)) throw new RangeError('Expected a nonzero path tangent and a transverse facing.')
  const scale = 1 / length
  return [x * scale, y * scale, z * scale]
}

function perpendicular([x, y, z]: Point3, [u, v, w]: Point3) {
  return unit(y * w - z * v, z * u - x * w, x * v - y * u)
}

/** Cap both ends by default. A loop connects the last station to the first, so supply each only once. */
export function sweep(stations: readonly Station[], sides = 8, loop = false): MeshTemplate {
  checkSections(stations.length, sides)
  const points: number[] = []
  const last = stations.length - 1
  if (loop && (last < 2 || stations[0].center.every((p, k) => p === stations[last].center[k]))) {
    throw new RangeError('A loop needs at least three stations without a repeated endpoint.')
  }
  for (const [index, { center, width, thickness, facing }] of stations.entries()) {
    if (width < 0 || thickness < 0 || !Number.isFinite(width) || !Number.isFinite(thickness)) {
      throw new RangeError('Expected finite nonnegative half sizes.')
    }
    const next = stations[index + 1]?.center ?? (loop ? stations[0].center : center)
    const previous = stations[index - 1]?.center ?? (loop ? stations[last].center : center)
    const tangent = unit(next[0] - previous[0], next[1] - previous[1], next[2] - previous[2])
    const across = perpendicular(tangent, facing)
    const up = perpendicular(across, tangent)
    for (let side = 0; side < sides; side++) {
      const angle = side / sides * Math.PI * 2
      const a = Math.cos(angle) * width, b = Math.sin(angle) * thickness
      for (let axis = 0; axis < 3; axis++) points.push(center[axis] + across[axis] * a + up[axis] * b)
    }
  }
  const caps = [stations[0].swatch ?? 0, stations[last].swatch ?? 0] as const
  return { points, triangles: connectSections(stations, sides, loop ? 'loop' : caps) }
}

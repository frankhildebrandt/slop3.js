type Vec3 = [number, number, number]
type Box = readonly [min: Vec3, max: Vec3]
type Reader = (x: number, y: number, z: number) => number
type Shape = (id: number, cell: Vec3, min: Vec3, max: Vec3, read: Reader) => boolean
const EPSILON = 1e-5

/** Compute a feet-anchored, axis-aligned body in world units. */
export function bodyBounds([x, y, z]: Vec3, radius: number, height: number): [Vec3, Vec3] {
  return [[x - radius, y, z - radius], [x + radius, y + height, z + radius]]
}

/** Test a world box against a local shape or a whole cell. Touching faces are clear. */
export function boxOverlapsCell(min: Vec3, max: Vec3, cell: Vec3, box?: Box) {
  return cell.every((value, axis) => max[axis] > value + (box?.[0][axis] ?? 0) + EPSILON &&
    min[axis] < value + (box?.[1][axis] ?? 1) - EPSILON)
}

/** Visit intersected cells in y,z,x order. Only matching IDs need a narrow-phase shape test. */
export function intersectsCells([min, max]: Box, read: Reader, matches: (id: number) => boolean, shape?: Shape) {
  for (let y = Math.floor(min[1] + EPSILON); y <= Math.floor(max[1] - EPSILON); y++) {
    for (let z = Math.floor(min[2] + EPSILON); z <= Math.floor(max[2] - EPSILON); z++) {
      for (let x = Math.floor(min[0] + EPSILON); x <= Math.floor(max[0] - EPSILON); x++) {
        const id = read(x, y, z)
        if (!matches(id)) continue
        const cell: Vec3 = [x, y, z]
        if (!shape || shape(id, cell, min, max, read)) return true
      }
    }
  }
  return false
}

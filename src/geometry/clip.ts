/** Points with dot(normal, xyz) <= maximum are inside the half-space. */
export type ClipPlane = readonly [x: number, y: number, z: number, maximum: number]

/** Split a convex polygon. Interpolate every component after XYZ along with the position. */
export function splitPolygon(vertices: number[][], [x, y, z, maximum]: ClipPlane) {
  if (!(x || y || z) || ![x, y, z, maximum].every(Number.isFinite)) throw new RangeError('Expected a finite plane.')
  const inside: number[][] = [], outside: number[][] = []
  let hasOutside = false
  for (let i = 0; i < vertices.length; i++) {
    const a = vertices[i], b = vertices[(i + 1) % vertices.length]
    if (a.length < 3 || a.length !== b.length) throw new RangeError('Expected equally sized XYZ vertices.')
    const da = x * a[0] + y * a[1] + z * a[2] - maximum
    const db = x * b[0] + y * b[1] + z * b[2] - maximum
    if (da <= 0) inside.push(a)
    if (da >= 0) outside.push(a)
    if (da > 0) hasOutside = true
    if (da === 0 || db === 0 || (da < 0) === (db < 0)) continue
    const t = da / (da - db)
    const point = a.map((value, k) => value + t * (b[k] - value))
    inside.push(point)
    outside.push(point)
  }
  if (!hasOutside) outside.length = 0
  return { inside, outside }
}

/** Keep the fragments outside a convex cutter. Plane order determines the partition. */
export function subtractConvex(face: number[][], planes: readonly ClipPlane[]) {
  if (!planes.length) return [face]
  const fragments: number[][][] = []
  let rest = face
  for (const plane of planes) {
    if (rest.length < 3) break
    const { inside, outside } = splitPolygon(rest, plane)
    if (outside.length >= 3) fragments.push(outside)
    rest = inside
  }
  return fragments
}

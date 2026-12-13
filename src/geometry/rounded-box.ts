import type { Point3 } from '../frustum.js'

/** Split only the two bevels. A full-radius edge needs a single shared midpoint. */
function cuts(half: number, radius: number, segments: number) {
  if (radius === 0) return [-half, half]
  const values = Array.from({ length: segments }, (_, i) => -half + radius * i / segments)
  const inner = half - radius
  return [...values, ...(!inner ? [0] : [-inner, inner]), ...values.map(value => -value).reverse()]
}

/**
 * Make a centered cuboid with circular fillets, outward triangles and one UV square per face.
 * Size is the full XYZ extent. A positive radius gives adjacent faces matching normals at UV seams.
 */
export function roundedBox(size: Point3, radius: number, segments = 4) {
  if (size.length !== 3 || !size.every(n => Math.fround(n / 2) > 0 && Number.isFinite(Math.fround(n))) ||
    !(radius >= 0 && radius <= Math.min(...size) / 2)) {
    throw new RangeError('Expected positive dimensions and a radius up to half the shortest side.')
  }
  if (!Number.isInteger(segments) || segments < 1 || segments > 64) {
    throw new RangeError('Expected 1 to 64 segments per bevel.')
  }
  const half = size.map(n => n / 2)
  const axes = half.map(n => cuts(n, radius, segments))
  const positions: number[] = [], normals: number[] = [], uv: number[] = [], indices: number[] = []
  for (let axis = 0; axis < 3; axis++) {
    const u = (axis + 1) % 3, v = (axis + 2) % 3
    const width = axes[u].length
    for (const sign of [-1, 1]) {
      for (const [row, y] of axes[v].entries()) {
        for (const [column, x] of axes[u].entries()) {
          const i = positions.length / 3
          const point = [0, 0, 0]
          point[axis] = sign * half[axis]
          point[u] = x * sign
          point[v] = y
          const normal = point.map((p, k) => Math.sign(p) * Math.max(0, Math.abs(p) - (half[k] - radius)))
          normal[axis] = sign * radius
          const length = Math.hypot(...normal)
          for (let k = 0; k < 3; k++) {
            const n = length ? normal[k] / length : k === axis ? sign : 0
            normals.push(n)
            positions.push(point[k] - normal[k] + n * radius)
          }
          uv.push(.5 + x / size[u], .5 + y / size[v])
          if (row && column) indices.push(i - width - 1, i - width, i, i - width - 1, i, i - 1)
        }
      }
    }
  }
  return {
    positions: new Float32Array(positions), normals: new Float32Array(normals),
    uv: new Float32Array(uv), indices: new Uint32Array(indices),
  }
}

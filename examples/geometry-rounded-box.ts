import { roundedBox } from 'slop3.js/geometry/rounded-box'

/** Build the unit block once and reuse its buffers for every instance. */
export function block(radius = .065, segments = 4) {
  const { positions, normals, uv, indices } = roundedBox([1, 1, 1], radius, segments)
  return { positions, normals, uv, indices, triangles: indices.length / 3 }
}

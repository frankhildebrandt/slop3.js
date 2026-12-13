import { sweep } from 'slop3.js/geometry/sweep'

/** Bend a tube in the XY plane and split the triangle records into a GPU index buffer and per-face palette IDs. */
export function bentTube() {
  const { points, triangles } = sweep([
    { center: [0, 0, 0], facing: [0, 0, 1], width: .2, thickness: .1 },
    { center: [0, 1, 0], facing: [0, 0, 1], width: .2, thickness: .1, swatch: 1 },
    { center: [1, 2, 0], facing: [0, 0, 1], width: .12, thickness: .1 },
  ], 12)
  const faces = triangles.length / 4
  const indices = new Uint32Array(faces * 3)
  const swatches = new Uint32Array(faces)
  for (let i = 0; i < faces; i++) {
    indices.set(triangles.slice(4 * i, 4 * i + 3), 3 * i)
    swatches[i] = triangles[4 * i + 3]
  }
  return { positions: new Float32Array(points), indices, swatches }
}

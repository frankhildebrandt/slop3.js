import { sweep, type Station } from 'slop3.js/geometry/sweep'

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

/** Close a ribbed trefoil with a final band from the last station back to the first. */
export function trefoil(sides = 24, radius = .32, ribs = 96) {
  const count = ribs * 5
  const path = Array.from({ length: count }, (_, i): Station => {
    const t = 2 * Math.PI * i / count
    const r = 1 + .46 * Math.cos(3 * t)
    const width = radius * (1 + Math.cos(ribs * t) / 32)
    return {
      center: [r * Math.cos(2 * t), r * Math.sin(2 * t), .57 * Math.sin(3 * t)],
      facing: [0, 0, 1], width, thickness: width,
    }
  })
  return sweep(path, sides, true)
}

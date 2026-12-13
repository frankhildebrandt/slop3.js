import { indexedNormals, positionBounds } from 'slop3.js/geometry'

/** Build two triangles sharing an edge and measure their local bounding box. */
export function foldedSurface() {
  const positions = new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 2])
  const indices = new Uint16Array([0, 1, 2, 0, 3, 1])
  return { positions, indices, normals: indexedNormals(positions, indices), bounds: positionBounds(positions) }
}

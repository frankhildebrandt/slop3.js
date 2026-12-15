export interface MeshSamples {
  positions: ArrayLike<number>
  normals: ArrayLike<number>
  indices: ArrayLike<number>
}

export interface SkySamples {
  waterCorner?(x: number, height: number, z: number): number
  exposure(x: number, y: number, z: number): number
}

/** Assign a linear light byte per vertex. Split vertices where adjacent triangles need different light. */
export function meshLight(mesh: MeshSamples, base: number, sky: SkySamples, liquid = false) {
  const { positions, normals, indices } = mesh
  const light = new Uint8Array(positions.length / 3)
  const inset = liquid ? -.002 : .002
  for (let offset = 0; offset < indices.length; offset += 3) {
    const a = indices[offset] * 3, b = indices[offset + 1] * 3, c = indices[offset + 2] * 3
    if (liquid && normals[a + 1] === 1) continue
    const x = Math.floor((positions[a] + positions[b] + positions[c]) / 3 + normals[a] * inset)
    const y = base + (positions[a + 1] + positions[b + 1] + positions[c + 1]) / 3 + normals[a + 1] * .002
    const z = Math.floor((positions[a + 2] + positions[b + 2] + positions[c + 2]) / 3 + normals[a + 2] * inset)
    const intensity = Math.round(sky.exposure(x, y, z) * 255)
    light[indices[offset]] = light[indices[offset + 1]] = light[indices[offset + 2]] = intensity
  }
  if (liquid) {
    for (let i = 0; i < positions.length; i += 3) {
      if (normals[i + 1] !== 1) continue
      const x = positions[i], y = base + positions[i + 1], z = positions[i + 2]
      const value = sky.waterCorner && Number.isInteger(x) && Number.isInteger(z)
        ? sky.waterCorner(x, y, z) : sky.exposure(Math.floor(x), y, Math.floor(z))
      light[i / 3] = Math.round(value * 255)
    }
  }
  return light
}

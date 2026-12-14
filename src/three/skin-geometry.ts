import { BufferGeometry, Float32BufferAttribute, Uint16BufferAttribute, Vector3 } from 'three'

/** Indexed triangles with four joint indices and four weights per vertex. */
export interface SkinSurface {
  positions: ArrayLike<number>
  uvs: ArrayLike<number>
  indices: ArrayLike<number>
  colors?: ArrayLike<number>
  skinIndices: ArrayLike<number>
  skinWeights: ArrayLike<number>
  /** Disjoint pairs of duplicate vertices on UV boundaries. */
  seams?: ArrayLike<number>
}

function checkIndices(values: ArrayLike<number>, limit: number) {
  for (let i = 0; i < values.length; i++) {
    const value = values[i]
    if (!Number.isInteger(value) || value < 0 || value >= limit) throw new RangeError('Invalid surface or joint index.')
  }
}

function validate({ positions, uvs, colors, indices, skinIndices, skinWeights, seams = [] }: SkinSurface) {
  const count = positions.length / 3
  if (!Number.isInteger(count) || uvs.length !== count * 2 || (colors && colors.length !== positions.length)
    || skinIndices.length !== count * 4 || skinWeights.length !== count * 4 || indices.length % 3 || seams.length % 2) {
    throw new RangeError('Expected complete vertex, triangle and seam records.')
  }
  checkIndices(indices, count)
  checkIndices(seams, count)
  checkIndices(skinIndices, 65536)
  for (let i = 0; i < skinWeights.length; i += 4) {
    let sum = 0
    for (let k = 0; k < 4; k++) {
      const weight = skinWeights[i + k]
      if (!(weight >= 0 && weight <= 1)) throw new RangeError('Invalid skin weight.')
      sum += weight
    }
    if (Math.abs(sum - 1) > 1e-5) throw new RangeError('Skin weights must sum to one.')
  }
}

/** Copy the surface into caller-owned buffers and smooth normals across paired UV seams. */
export function skinGeometry(surface: SkinSurface) {
  validate(surface)
  const { positions, uvs, colors, indices, skinIndices, skinWeights, seams = [] } = surface
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2))
  if (colors) geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setAttribute('skinIndex', new Uint16BufferAttribute(skinIndices, 4))
  geometry.setAttribute('skinWeight', new Float32BufferAttribute(skinWeights, 4))
  geometry.setIndex(Array.isArray(indices) ? indices : Array.from(indices))
  geometry.computeVertexNormals()
  const normal = geometry.getAttribute('normal'), a = new Vector3(), b = new Vector3()
  for (let i = 0; i < seams.length; i += 2) {
    const first = seams[i], last = seams[i + 1]
    a.fromBufferAttribute(normal, first).add(b.fromBufferAttribute(normal, last)).normalize()
    normal.setXYZ(first, a.x, a.y, a.z)
    normal.setXYZ(last, a.x, a.y, a.z)
  }
  return geometry
}

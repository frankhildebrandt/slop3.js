interface CavityOptions {
  /** Use four for triangles carrying a palette index after the three vertex indices. */
  stride?: 3 | 4
  /** Smoothing passes across the immediate neighbors. Defaults to two. */
  passes?: number
}

/** Signed one-ring curvature for packed XYZ positions and unit normals. Hollows are positive. */
export function surfaceCavity(positions: ArrayLike<number>, normals: ArrayLike<number>, indices: ArrayLike<number>,
  { stride = 3, passes = 2 }: CavityOptions = {}) {
  if (positions.length % 3 || positions.length !== normals.length) throw new RangeError('Expected matching XYZ triples.')
  if ((stride !== 3 && stride !== 4) || indices.length % stride) throw new RangeError('Expected complete triangles.')
  if (!Number.isSafeInteger(passes) || passes < 0) throw new RangeError('Expected a nonnegative pass count.')
  const rings = Array.from({ length: positions.length / 3 }, () => new Set<number>())
  for (let i = 0; i < indices.length; i += stride) {
    const a = indices[i], b = indices[i + 1], c = indices[i + 2]
    if (!rings[a] || !rings[b] || !rings[c]) throw new RangeError('Triangle index outside the vertex buffer.')
    rings[a].add(b).add(c)
    rings[b].add(a).add(c)
    rings[c].add(a).add(b)
  }
  let values = new Float32Array(rings.length)
  for (const [index, ring] of rings.entries()) {
    const i = index * 3
    let sum = 0
    for (const other of ring) {
      const j = other * 3
      const x = positions[j] - positions[i], y = positions[j + 1] - positions[i + 1], z = positions[j + 2] - positions[i + 2]
      const length = Math.hypot(x, y, z)
      if (length > 1e-6) sum += (x * normals[i] + y * normals[i + 1] + z * normals[i + 2]) / length
    }
    if (ring.size) values[index] = sum / ring.size
  }
  if (!passes) return values
  let next = new Float32Array(values.length)
  for (let pass = 0; pass < passes; pass++) {
    for (const [index, ring] of rings.entries()) {
      let sum = values[index] * 2
      for (const other of ring) sum += values[other]
      next[index] = sum / (ring.size + 2)
    }
    const previous = values
    values = next
    next = previous
  }
  return values
}

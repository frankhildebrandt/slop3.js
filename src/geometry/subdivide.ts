interface Options {
  axes?: 'xy' | 'xz' | 'yz' | 'xyz'
  maxDepth?: number
}

/** Bisect the longest axis span until it fits or the depth budget is spent. Preserve all linear vertex channels. */
export function subdivideTriangle(face: number[][], limit: number, { axes = 'xyz', maxDepth = 5 }: Options = {}) {
  if (face.length !== 3 || face.some(v => v.length < 3 || v.length !== face[0].length)) {
    throw new RangeError('Expected three equally sized XYZ vertices.')
  }
  if (!(limit > 0 && Number.isFinite(limit)) || !Number.isInteger(maxDepth) || maxDepth < 0 || maxDepth > 16) {
    throw new RangeError('Expected a positive span and a depth from 0 to 16.')
  }
  const parts: number[][][] = []
  function split(vertices: number[][], depth: number) {
    let longest = limit, side = -1
    for (let i = 0; i < 3; i++) {
      const a = vertices[i], b = vertices[(i + 1) % 3]
      const span = Math.max(axes === 'yz' ? 0 : Math.abs(a[0] - b[0]),
        axes === 'xz' ? 0 : Math.abs(a[1] - b[1]), axes === 'xy' ? 0 : Math.abs(a[2] - b[2]))
      if (span > longest) {
        longest = span
        side = i
      }
    }
    if (side < 0 || !depth) {
      parts.push(vertices)
      return
    }
    const a = vertices[side], b = vertices[(side + 1) % 3], c = vertices[(side + 2) % 3]
    const middle = a.map((value, k) => (value + b[k]) / 2)
    split([a, middle, c], depth - 1)
    split([middle, b, c], depth - 1)
  }
  split(face, maxDepth)
  return parts
}

interface Prism {
  halfWidth: number
  halfDepth: number
  bottom?: number
  height: number
  bevel: number
  taper?: number
}

/** Flat XYZ triangles of a capped rectangular prism with cut corners. Taper scales the bottom footprint. */
export function chamferedPrism({ halfWidth: w, halfDepth: d, bottom: y = 0, height: h, taper = 1, bevel }: Prism) {
  if (![w, d, y, h, taper, bevel].every(Number.isFinite) || h <= 0 || taper <= 0 || bevel < 0 || bevel >= Math.min(w, d)) {
    throw new RangeError('Expected positive dimensions and a bevel smaller than each half size.')
  }
  const corners = bevel === 0 ? [[-w, -d], [-w, d], [w, d], [w, -d]]
    : [[-w + bevel, -d], [-w, -d + bevel], [-w, d - bevel], [-w + bevel, d],
      [w - bevel, d], [w, d - bevel], [w, -d + bevel], [w - bevel, -d]]
  const xyz: number[] = []
  for (const [i, [x, z]] of corners.entries()) {
    const [nx, nz] = corners[(i + 1) % corners.length]
    const bottom = [x * taper, y, z * taper], next = [nx * taper, y, nz * taper], top = [x, y + h, z], nextTop = [nx, y + h, nz]
    xyz.push(...bottom, ...next, ...nextTop, ...bottom, ...nextTop, ...top,
      0, y + h, 0, ...top, ...nextTop, 0, y, 0, ...next, ...bottom)
  }
  return xyz
}

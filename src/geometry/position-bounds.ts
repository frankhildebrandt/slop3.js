type XYZ = [number, number, number]

/** Measure the axis-aligned bounds of one or more packed XYZ positions, including unreferenced vertices. */
export function positionBounds(positions: Float32Array): readonly [min: XYZ, max: XYZ] {
  if (!positions.length || positions.length % 3) throw new RangeError('Expected one or more XYZ positions.')
  const min: XYZ = [positions[0], positions[1], positions[2]]
  const max: XYZ = [...min]
  for (let i = 3; i < positions.length; i += 3) {
    const x = positions[i], y = positions[i + 1], z = positions[i + 2]
    min[0] = Math.min(min[0], x)
    min[1] = Math.min(min[1], y)
    min[2] = Math.min(min[2], z)
    max[0] = Math.max(max[0], x)
    max[1] = Math.max(max[1], y)
    max[2] = Math.max(max[2], z)
  }
  return [min, max]
}

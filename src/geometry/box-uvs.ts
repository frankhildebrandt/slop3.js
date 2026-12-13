/** Project each unindexed XYZ triangle onto its dominant plane, preserving model-space texture scale. */
export function boxUvs(positions: ArrayLike<number>) {
  if (positions.length % 9) throw new RangeError('Expected three XYZ positions per triangle.')
  const uvs = new Float32Array(positions.length / 3 * 2)
  for (let i = 0; i < positions.length; i += 9) {
    const ax = positions[i], ay = positions[i + 1], az = positions[i + 2]
    const ux = positions[i + 3] - ax, uy = positions[i + 4] - ay, uz = positions[i + 5] - az
    const vx = positions[i + 6] - ax, vy = positions[i + 7] - ay, vz = positions[i + 8] - az
    const nx = Math.abs(uy * vz - uz * vy), ny = Math.abs(uz * vx - ux * vz), nz = Math.abs(ux * vy - uy * vx)
    const horizontal = nx >= ny && nx >= nz ? 2 : 0
    const vertical = ny > nx && ny >= nz ? 2 : 1
    for (let j = i; j < i + 9; j += 3) {
      uvs[j / 3 * 2] = positions[j + horizontal]
      uvs[j / 3 * 2 + 1] = positions[j + vertical]
    }
  }
  return uvs
}

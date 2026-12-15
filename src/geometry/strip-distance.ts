/** Distance from a relative XYZ position to a horizontal rectangle along a unit east/south direction. */
export function stripDistance(dx: number, dy: number, dz: number, axis: { east: number, south: number },
  halfLength: number, halfWidth: number) {
  const along = Math.abs(dx * axis.east + dz * axis.south)
  const across = Math.abs(dz * axis.east - dx * axis.south)
  return Math.hypot(Math.max(0, along - halfLength), dy, Math.max(0, across - halfWidth))
}

interface Window { x: number, z: number, width: number }

/** Sort row-major tiles by distance to a travel segment, charging a fraction of the path already covered. */
export class TileOrder {
  private signature = ''
  private indices: number[] = []

  /** Give the first tile relative to the camera, with a look-ahead vector in tile units. */
  arrange<T>(tiles: readonly T[], { x, z, width }: Window, aheadX = 0, aheadZ = 0) {
    const signature = [x, z, width, tiles.length, aheadX, aheadZ].join(',')
    if (this.signature !== signature) {
      if (!Number.isSafeInteger(width) || width < 1 || ![x, z, aheadX, aheadZ].every(Number.isFinite)) {
        throw new RangeError('Expected a positive row width and finite coordinates.')
      }
      const travel = aheadX ** 2 + aheadZ ** 2
      const cost = new Float64Array(tiles.length)
      const indices = new Array<number>(tiles.length)
      for (let i = 0; i < tiles.length; i++) {
        const dx = x + i % width, dz = z + Math.floor(i / width)
        const t = travel < 1 ? 0 : Math.max(0, Math.min(1, (dx * aheadX + dz * aheadZ) / travel))
        cost[i] = (dx - aheadX * t) ** 2 + (dz - aheadZ * t) ** 2 + travel * t * t * .14
        indices[i] = i
      }
      this.indices = indices.sort((a, b) => cost[a] - cost[b])
      this.signature = signature
    }
    return this.indices.map(index => tiles[index])
  }
}

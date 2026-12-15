/** Square grid of square tiles. The gutter is the padding on each side, in pixels. */
export interface TileAtlas {
  tilesPerSide: number
  tileSize: number
  gutter?: number
}

export function tileStride(tilesPerSide: number, tileSize: number, gutter: number) {
  if (!Number.isSafeInteger(tilesPerSide) || tilesPerSide < 1 || !Number.isSafeInteger(tileSize) || tileSize < 1 ||
    !Number.isSafeInteger(gutter) || gutter < 0) throw new RangeError('Invalid tile atlas dimensions.')
  return tileSize + 2 * gutter
}

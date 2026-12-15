type Reader = (x: number, y: number, z: number) => number

/** Trace up from a submerged eye and sample the partial top cell at the original horizontal coordinates. */
export function liquidSurface([x, y, z]: readonly [number, number, number], read: Reader, maxRise: number,
  liquid: (id: number) => boolean, height: (read: Reader, x: number, top: number, z: number) => number) {
  if (!Number.isSafeInteger(maxRise) || maxRise < 0) throw new RangeError('Expected a finite cell limit.')
  const bx = Math.floor(x), bz = Math.floor(z)
  let top = Math.floor(y)
  for (let i = 0; i < maxRise && liquid(read(bx, top + 1, bz)); i++) top++
  return liquid(read(bx, top, bz)) ? top + height(read, x, top, z) : y
}

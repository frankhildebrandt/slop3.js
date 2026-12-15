interface Window { x: number, z: number, width: number, depth?: number }

/** Index a rectangular XZ slice once. The sampler receives local XZ, absolute Y and undefined for missing cells. */
export function columnWindow<C, V>(size: number, { x, z, width, depth = width }: Window,
  columnAt: (cx: number, cz: number) => C | undefined, sample: (column: C | undefined, x: number, y: number, z: number) => V) {
  const right = x + width, bottom = z + depth
  if (![size, width, depth].every(v => Number.isSafeInteger(v) && v > 0) ||
    ![x, z, right, bottom].every(Number.isSafeInteger)) throw new RangeError('Invalid column window.')
  const firstX = Math.floor(x / size), firstZ = Math.floor(z / size)
  const lastX = Math.floor((right - 1) / size), lastZ = Math.floor((bottom - 1) / size)
  const stride = lastX - firstX + 1
  const columns: (C | undefined)[] = []
  for (let row = firstZ; row <= lastZ; row++) {
    for (let col = firstX; col <= lastX; col++) columns.push(columnAt(col, row))
  }
  return (wx: number, y: number, wz: number) => {
    const cx = Math.floor(wx / size), cz = Math.floor(wz / size)
    const inside = wx >= x && wx < right && wz >= z && wz < bottom
    const column = inside ? columns[(cz - firstZ) * stride + cx - firstX] : undefined
    return sample(column, wx - cx * size, y, wz - cz * size)
  }
}

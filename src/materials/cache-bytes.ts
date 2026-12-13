export type PixelMaps = Record<string, Uint8Array | Uint8ClampedArray>

export function checkBudget(bytes: number) {
  if (!Number.isSafeInteger(bytes) || bytes < 0) throw new RangeError('Expected a nonnegative byte budget.')
}

/** Count whole backing buffers once per entry, even when several maps are views into one allocation. */
export function mapBytes(maps: unknown) {
  if (!maps || typeof maps !== 'object' || ArrayBuffer.isView(maps) || Array.isArray(maps)) return 0
  const buffers = new Set<ArrayBufferLike>()
  let bytes = 0
  for (const map of Object.values(maps)) {
    if (!(map instanceof Uint8Array || map instanceof Uint8ClampedArray) || !map.byteLength) return 0
    if (buffers.has(map.buffer)) continue
    buffers.add(map.buffer)
    bytes += map.buffer.byteLength
  }
  return bytes
}

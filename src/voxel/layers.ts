export type LayerColumn = Uint16Array | {
  data: Uint16Array
  sections: ReadonlyMap<number, unknown>
  floor?: Int16Array
}

/** Ascending section indices for a dense surface and optional sparse edits. Zero is empty. */
export function visibleLayers(size: number, minY: number, solid: Uint8Array, column: LayerColumn,
  neighbors: readonly (LayerColumn | undefined)[] = []) {
  if (!Number.isSafeInteger(size) || size < 1 || !Number.isSafeInteger(minY)) throw new RangeError('Invalid column dimensions.')
  const area = size * size
  const surface = column instanceof Uint16Array ? column : column.data
  let last = surface.length - 1
  while (last >= 0 && !surface[last]) last--
  const layers = new Set<number>()
  for (let i = 0; i * size * area <= last; i++) layers.add(i)
  if (column instanceof Uint16Array) return [...layers]
  for (let i = 0; minY < 0 && i < area; i++) {
    if (i >= surface.length || !solid[surface[i]]) {
      layers.add(-1)
      break
    }
  }
  for (const y of column.sections.keys()) {
    layers.add(y)
    if (y < 0) {
      if (y * size > minY) layers.add(y - 1)
      if (y < -1) layers.add(y + 1)
    }
  }
  let low = 0, high = minY
  for (let i = -1; i < neighbors.length; i++) {
    const source = i === -1 ? column : neighbors[i]
    if (!source) continue
    if (i >= 0 && !(source instanceof Uint16Array)) {
      for (const y of source.sections.keys()) if (y < 0) layers.add(y)
    }
    const floor = source instanceof Uint16Array ? undefined : source.floor
    if (!floor) high = 0
    else for (let j = 0; j < floor.length; j++) {
      low = Math.min(low, floor[j])
      high = Math.max(high, floor[j])
    }
  }
  for (let y = Math.floor(Math.max(minY, low) / size); y <= Math.floor(Math.min(-1, high) / size); y++) layers.add(y)
  return [...layers].sort((a, b) => a - b)
}

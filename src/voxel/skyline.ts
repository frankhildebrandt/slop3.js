/** Include a band of layers around a world-space height. */
export function nearLayer(layer: number, eyeY: number, size: number, band: number) {
  return Math.abs(layer - Math.floor(eyeY / size)) <= band
}

type Dense = Uint16Array | { data: Uint16Array }

/** Prioritize the skyline, exposed edges and the eye band. Use ascending layer indices, with zero as air. */
export function skylineLayers(size: number, level: number, center: Dense, neighbors: readonly (Dense | undefined)[],
  layers: readonly number[], eyeY: number, band: number) {
  if (!Number.isSafeInteger(size) || size <= 0 || !Number.isSafeInteger(level) || level < 0 ||
      !Number.isSafeInteger(band) || band < 0 || !Number.isFinite(eyeY)) throw new RangeError('Invalid layer dimensions.')
  const area = size * size
  let floor = Infinity
  const scan = (source: Dense, start: number, stride: number, count: number) => {
    const dense = source instanceof Uint16Array ? source : source.data
    for (let i = 0; i < count && floor > level; i++) {
      const cell = start + i * stride
      const limit = Math.min(floor + 1, dense.length / area)
      let y = level + 1
      while (y < limit && dense[cell + y * area]) y++
      floor = Math.min(floor, y - 1)
    }
  }
  scan(center, 0, 1, area)
  if (neighbors[0]) scan(neighbors[0], size - 1, size, size)
  if (neighbors[1]) scan(neighbors[1], 0, size, size)
  if (neighbors[2]) scan(neighbors[2], area - size, 1, size)
  if (neighbors[3]) scan(neighbors[3], 0, 1, size)
  const first = Math.floor(floor / size) - 1
  const surface: number[] = [], depth: number[] = []
  for (let i = layers.length - 1; i >= 0; i--) {
    const layer = layers[i]
    if (layer >= first || nearLayer(layer, eyeY, size, band)) surface.push(layer)
    else depth.push(layer)
  }
  return { surface, depth }
}

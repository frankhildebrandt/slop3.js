export interface TileLayout {
  /** Tiles per side, interior width and per-edge padding, in pixels. */
  columns: number
  tile: number
  gutter: number
}

export type TileRect = readonly [left: number, bottom: number, width: number]

/** Resolve square atlas dimensions once when composing the shader. */
export function dimensions({ columns, tile, gutter }: TileLayout) {
  const stride = tile + 2 * gutter
  const size = columns * stride
  if (![columns, tile, gutter].every(Number.isInteger) || columns < 1 || tile < 1 || gutter < 0 || size > 65535) {
    throw new RangeError('Expected whole tile dimensions and a square atlas up to 65535 texels per side.')
  }
  return { columns, tile, gutter, stride, size }
}

/** Map a normalized UV to one square, excluding its padding. */
export function tileUv([x, y, width]: TileRect) {
  if (![x, y, width].every(Number.isFinite) || x < 0 || y < 0 || Math.fround(width) <= 0 ||
      x + width > 1 || y + width > 1 || Math.fround(x + width) <= Math.fround(x) || Math.fround(y + width) <= Math.fround(y)) {
    throw new RangeError('The nonempty tile rectangle must lie in [0, 1]².')
  }
  return `(coords - vec2f(${x}, ${y})) / ${width}`
}

export interface DetailLayout extends TileLayout {
  /** Slots per side of the detail texture, including the reserved lookup slot. */
  slots?: number
  /** Border as a fraction of an unpadded detail tile. */
  padding?: number
}

/** Validate the same byte-sized slot indices and filtered border for both shader languages. */
export function detailDimensions({ slots = 4, padding = 1 / 32, ...atlas }: DetailLayout) {
  const geometry = dimensions(atlas)
  if (!Number.isInteger(slots) || slots < 2 || slots > 16 || !Number.isFinite(padding) ||
    Math.fround(padding / 4) <= 0 || padding > .5) {
    throw new RangeError('Expected 2 to 16 slots per side and padding in (0, 0.5].')
  }
  const scale = 1 / (slots * (1 + 2 * padding))
  return { ...geometry, slots, padding, scale }
}

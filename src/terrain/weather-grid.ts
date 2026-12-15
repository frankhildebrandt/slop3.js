import type { SampleArea } from '../render/sample-window.js'

interface Floor {
  data: Float32Array
  write(index: number, x: number, z: number, ceiling: number): void
}

/** Sample a row-major weather field. A slide reuses the previous roof, heat mask and optional floor RG. */
export class WeatherGrid {
  readonly ceiling: Float32Array<ArrayBuffer>
  readonly hot: Uint8Array<ArrayBuffer>

  constructor(readonly size: number) {
    if (!Number.isSafeInteger(size) || size < 1) throw new RangeError('Expected a positive grid size.')
    this.ceiling = new Float32Array(size ** 2)
    this.hot = new Uint8Array(size ** 2)
  }

  /** Supply both deltas only when the previous channels and callbacks still describe the same world. */
  scan({ x, z, dx, dz }: SampleArea, roof: (x: number, z: number) => number,
    heated?: (x: number, z: number, ceiling: number) => boolean, floor?: Floor) {
    const { size, ceiling, hot } = this
    if (![x, z, dx ?? 0, dz ?? 0].every(Number.isSafeInteger) || (dx === undefined) !== (dz === undefined)
      || (floor && floor.data.length !== size * size * 4)) throw new RangeError('Invalid weather grid layout.')
    const sx = dx ?? size, sz = dz ?? size
    const start = Math.max(0, -sx), end = Math.min(size, size - sx)
    const offset = sx + sz * size
    const reverse = offset < 0
    const data = floor?.data
    if (!heated) hot.fill(0)
    for (let row = 0; row < size; row++) {
      const r = reverse ? size - row - 1 : row
      const covered = r + sz >= 0 && r + sz < size
      for (let col = 0; col < size; col++) {
        const c = reverse ? size - col - 1 : col
        const i = r * size + c
        if (covered && c >= start && c < end) {
          const previous = i + offset
          ceiling[i] = ceiling[previous]
          if (heated) hot[i] = hot[previous]
          if (data) {
            data[i * 4] = data[previous * 4]
            data[i * 4 + 1] = data[previous * 4 + 1]
          }
          continue
        }
        const height = roof(x + c, z + r)
        ceiling[i] = height
        floor?.write(i, x + c, z + r, height)
        if (heated) hot[i] = heated(x + c, z + r, height) ? 255 : 0
      }
    }
    return !!heated && hot.includes(255)
  }
}

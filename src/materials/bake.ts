import { checkSize, type Sampler } from './surface.js'

const channels = {
  color: 4, normal: 4, orm: 4, emissive: 4,
  height: 1, alpha: 1, roughness: 1, metalness: 1, occlusion: 1, emission: 1,
} as const

export type MaterialMap = keyof typeof channels
export type MaterialMaps<K extends MaterialMap> = { [P in K]: Uint8ClampedArray<ArrayBuffer> }
export interface BakeOptions<K extends MaterialMap> {
  width: number
  height?: number
  /** Choose only the outputs to allocate. ORM stores occlusion, roughness and metalness in RGB. */
  maps: readonly K[]
  /** Relief scale at 128 texels per repeat. Scales with resolution on each axis. */
  normalStrength?: number
  /** Tangent +Y points up by default. Use down for the opposite green channel convention. */
  normalY?: 'up' | 'down'
}

function allocate<K extends MaterialMap>(maps: readonly K[], count: number) {
  if (!maps.length) throw new RangeError('Select at least one material map.')
  const result: Partial<MaterialMaps<MaterialMap>> = {}
  for (const key of maps) {
    if (!Object.hasOwn(channels, key) || result[key]) throw new RangeError('Unknown or repeated material map.')
    result[key] = new Uint8ClampedArray(count * channels[key])
  }
  return result as MaterialMaps<K>
}

/** Wrapped central differences. A strip has one extra height row at each end. */
function normals(out: Uint8ClampedArray, heights: Float32Array, width: number, rows: number,
  strengthX: number, strengthY: number, border: number) {
  for (let y = 0; y < rows; y++) {
    const row = (y + border) * width
    const above = y === 0 && !border ? (rows - 1) * width : row - width
    const below = y === rows - 1 && !border ? 0 : row + width
    for (let x = 0; x < width; x++) {
      const dx = (heights[row + (x + width - 1) % width] - heights[row + (x + 1) % width]) * strengthX
      const dy = (heights[below + x] - heights[above + x]) * strengthY
      const length = Math.hypot(dx, dy, 1)
      const i = (y * width + x) * 4
      out[i] = Math.round((dx / length * .5 + .5) * 255)
      out[i + 1] = Math.round((dy / length * .5 + .5) * 255)
      out[i + 2] = Math.round((1 / length * .5 + .5) * 255)
      out[i + 3] = 255
    }
  }
}

function bake<K extends MaterialMap>(sample: Sampler, options: BakeOptions<K>, start: number, rows: number) {
  const { width, height = width, maps, normalStrength = 1, normalY = 'up' } = options
  if (!Number.isFinite(normalStrength)) throw new RangeError('Expected finite normal strength.')
  const result = allocate(maps, width * rows)
  const output: Partial<MaterialMaps<MaterialMap>> = result
  const { color, normal, orm, emissive } = output
  const border = normal && rows < height ? 1 : 0
  const heights = normal && new Float32Array(width * (rows + border * 2))
  for (let row = -border; row < rows + border; row++) {
    const y = (start + row + height) % height
    const v = (y + .5) / height
    for (let x = 0; x < width; x++) {
      const p = sample((x + .5) / width, v, y * width + x)
      const i = row * width + x, offset = i * 4
      if (heights) heights[i + border * width] = p.height
      if (row < 0 || row >= rows) continue
      if (color) {
        color[offset] = p.color[0]
        color[offset + 1] = p.color[1]
        color[offset + 2] = p.color[2]
        color[offset + 3] = (p.alpha ?? 1) * 255
      }
      if (orm) {
        orm[offset] = (p.occlusion ?? 1) * 255
        orm[offset + 1] = p.roughness * 255
        orm[offset + 2] = (p.metalness ?? 0) * 255
        orm[offset + 3] = 255
      }
      if (emissive) {
        const tint = p.emissionTint ?? p.color, power = p.emission ?? 0
        emissive[offset] = tint[0] * power
        emissive[offset + 1] = tint[1] * power
        emissive[offset + 2] = tint[2] * power
        emissive[offset + 3] = 255
      }
      if (output.height) output.height[i] = p.height * 255
      if (output.roughness) output.roughness[i] = p.roughness * 255
      if (output.metalness) output.metalness[i] = (p.metalness ?? 0) * 255
      if (output.occlusion) output.occlusion[i] = (p.occlusion ?? 1) * 255
      if (output.alpha) output.alpha[i] = (p.alpha ?? 1) * 255
      if (output.emission) output.emission[i] = (p.emission ?? 0) * 255
    }
  }
  if (normal && heights) normals(normal, heights, width, rows,
    normalStrength * width / 128, normalStrength * height / 128 * (normalY === 'up' ? 1 : -1), border)
  return result
}

/** Bake selected RGBA8 and single-channel R8 maps in a single sampling pass. */
export function bakeMaterial<K extends MaterialMap>(sample: Sampler, options: BakeOptions<K>) {
  const { width, height = width } = options
  checkSize(width, height)
  return bake(sample, options, 0, height)
}

/** Upload or encode one strip at a time. Pure samplers may be called again on neighboring rows for normals. */
export function* materialStrips<K extends MaterialMap>(sample: Sampler, options: BakeOptions<K>, stripHeight = 128) {
  const { width, height = width } = options
  checkSize(width, height)
  checkSize(width, stripHeight)
  for (let y = 0; y < height; y += stripHeight) {
    const rows = Math.min(stripHeight, height - y)
    yield { y, rows, maps: bake(sample, options, y, rows) }
  }
}

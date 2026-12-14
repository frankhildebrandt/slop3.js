import { bakeMaterial } from './bake.js'
import { field } from './patterns.js'

const SIZE = 128

type Field = (x: number, y: number) => number

function hash(x: number, y: number, seed: number) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 2147483647)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

/** Value noise with lattice cells across (and optionally down) the tile, wrapping seamlessly at the edges. */
export function tileNoise(cells: number, seed: number, rows = cells): Field {
  return (x, y) => field(x / SIZE, y / SIZE, cells, rows, seed, hash)
}

export const octaves = (seed: number, ...cells: number[]): Field => {
  const layers = cells.map((count, index) => tileNoise(count, seed + index * 17))
  return blend(layers)
}

/** Streaks run along the tile's v axis, as in hair strands or brushed metal. */
export const streaks = (seed: number, ...cells: number[]): Field =>
  blend(cells.map((count, index) => tileNoise(count, seed + index * 17, Math.max(1, count / 16))))

function blend(layers: Field[]): Field {
  const weights = layers.map((_, index) => .5 ** index)
  const total = weights.reduce((sum, weight) => sum + weight, 0)
  return (x, y) => layers.reduce((sum, layer, index) => sum + layer(x, y) * weights[index], 0) / total
}

interface Recipe {
  /** Brightness multiplier and warm shift of the dye or skin color, both around zero. */
  tone(x: number, y: number): [light: number, warm: number]
  height: Field
  normalScale: number
  roughness: number
  metalness?: number
  /** Texture repeats per model unit (roughly per meter). */
  density: number
}

export function weave(x: number, y: number) {
  const threads = 32, step = SIZE / threads
  const column = Math.floor(x / step), row = Math.floor(y / step)
  const over = (column + row) % 4 < 2
  const u = (x % step) / step, v = (y % step) / step
  const ridge = over ? Math.sin(v * Math.PI) : Math.sin(u * Math.PI)
  return .35 + ridge * .65
}

/** Keep the original sampling domain at every output resolution. */
export function bakeFinish(size: number, recipe: Recipe) {
  const { tone, height, density, normalScale, roughness, metalness = 0 } = recipe
  const { color, normal } = bakeMaterial((_u, _v, index) => {
    const x = index % size * SIZE / size, y = Math.floor(index / size) * SIZE / size
    const [light, warm] = tone(x, y)
    const base = Math.min(1, .93 + light)
    return {
      color: [Math.round(base * (1 + warm * .5) * 255), Math.round(base * 255), Math.round(base * (1 - warm * .6) * 255)],
      height: height(x, y), roughness,
    }
  }, { width: size, maps: ['color', 'normal'], normalY: 'down' })
  return { width: size, height: size, color, normal, density, normalScale, roughness, metalness }
}

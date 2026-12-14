import { hashAt } from './hash.js'

type Hash = (x: number, z: number, seed: number) => number
export interface NoiseLayer { cells: number; seed: number; weight: number }

const sampleHash: Hash = (x, z, seed) => hashAt(x, 0, z, seed)

function checkCount(value: number) {
  if (!Number.isSafeInteger(value) || value < 1) throw new RangeError('Expected a positive integer.')
}

function sample(u: number, v: number, cells: number, seed: number, hash: Hash) {
  const x = u * cells, z = v * cells
  const ix = Math.floor(x), iz = Math.floor(z)
  const smooth = (t: number) => t * t * (3 - 2 * t)
  const east = smooth(x - ix), south = smooth(z - iz)
  const wrap = (i: number) => (i % cells + cells) % cells
  const corner = (dx: number, dz: number) => hash(wrap(ix + dx), wrap(iz + dz), seed)
  const row = (dz: number) => corner(0, dz) * (1 - east) + corner(1, dz) * east
  return row(0) * (1 - south) + row(1) * south
}

/** Periodic smooth noise at normalized coordinates. */
export function tileNoise(u: number, v: number, cells: number, seed = 0, hash: Hash = sampleHash) {
  checkCount(cells)
  return sample(u, v, cells, seed, hash)
}

/** Bake weighted octaves to a square R8 texture at texel centers. */
export function noiseTile(size: number, layers: readonly NoiseLayer[], hash: Hash = sampleHash) {
  checkCount(size)
  let total = 0
  for (const { cells, weight } of layers) {
    checkCount(cells)
    if (weight < 0) throw new RangeError('Expected nonnegative weights.')
    total += weight
  }
  if (!(total > 0 && Number.isFinite(total))) throw new RangeError('Expected a positive total weight.')
  const pixels = new Uint8Array(size * size)
  for (let z = 0; z < size; z++) for (let x = 0; x < size; x++) {
    const u = (x + .5) / size, v = (z + .5) / size
    let value = 0
    for (const { cells, seed, weight } of layers) value += sample(u, v, cells, seed, hash) * weight
    pixels[x + z * size] = Math.round(value / total * 255)
  }
  return pixels
}

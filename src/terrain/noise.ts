import { mix, smooth } from '../animation/interpolation.js'
import { hashAt } from '../materials/hash.js'

export { hashAt }

/** Hash a UTF-16 seed into an unsigned 32-bit world key. */
export function seedHash(value: string): number {
  let hash = 2166136261
  for (let index = 0; index < value.length; index++) hash = Math.imul(hash ^ value.charCodeAt(index), 16777619)
  return hash >>> 0
}

/** Sample smooth 2D value noise on an unbounded unit lattice, including negative cells. */
export function noise(x: number, z: number, seed: number): number {
  const ix = Math.floor(x)
  const iz = Math.floor(z)
  const sx = smooth(x - ix)
  const sz = smooth(z - iz)
  return mix(mix(hashAt(ix, 0, iz, seed), hashAt(ix + 1, 0, iz, seed), sx),
    mix(hashAt(ix, 0, iz + 1, seed), hashAt(ix + 1, 0, iz + 1, seed), sx), sz)
}

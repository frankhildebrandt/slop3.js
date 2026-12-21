import { hashAt } from '../materials/hash.js'

/** Make a repeatable, signed tear profile with pinned endpoints. Scale one profile for both sides of a seam. */
export function tornEdge(segments: number, seed: number, grain = .35) {
  if (!Number.isSafeInteger(segments) || segments < 2 || !Number.isSafeInteger(seed) || !(grain >= 0 && grain <= 1)) {
    throw new RangeError('Expected at least two segments, an integer seed and grain in [0, 1].')
  }
  const edge = new Float32Array(segments + 1)
  let drift = 0
  for (let i = 1; i < segments; i++) {
    drift = .87 * drift + .13 * (2 * hashAt(i, 0, 0, seed) - 1)
    const fiber = 2 * hashAt(i, 1, 0, seed) - 1
    edge[i] = (1 - grain) * drift + grain * fiber
  }
  return edge
}

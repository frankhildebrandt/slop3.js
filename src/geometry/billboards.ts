const quad = [-1, -1, 1, -1, 1, 1, -1, 1]

/** Indexed billboard corners and [phase, seed] pairs. Jitter spreads each offset inside its own time slot. */
export function billboardQuads(count: number, seedAt: (index: number) => number, jitter = 1) {
  if (!Number.isSafeInteger(count) || count < 0 || count > 0x3fffffff || !(jitter >= 0 && jitter <= 1)) {
    throw new RangeError('Expected a nonnegative quad count and jitter in [0, 1].')
  }
  const corners = new Float32Array(count * 8), phases = new Float32Array(count * 8)
  const indices = count < 16384 ? new Uint16Array(count * 6) : new Uint32Array(count * 6)
  for (let i = 0; i < count; i++) {
    const seed = seedAt(i), phase = (i + seed * jitter) / count
    if (!(seed >= 0 && seed < 1)) throw new RangeError('Expected a seed in [0, 1).')
    const start = i * 4
    corners.set(quad, start * 2)
    for (let j = start; j < start + 4; j++) {
      phases[j * 2] = phase
      phases[j * 2 + 1] = seed
    }
    indices.set([start, start + 1, start + 2, start, start + 2, start + 3], i * 6)
  }
  return { corners, phases, indices }
}

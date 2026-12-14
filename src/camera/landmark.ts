export interface Survey {
  minX: number; maxX: number
  minZ: number; maxZ: number
  stepX: number; stepZ: number
  hint?: readonly [number, number]
}

/** Search a height field on an inclusive grid, then refine around the best sample or fallback hint. */
export function pickLandmark({ minX, maxX, minZ, maxZ, stepX, stepZ, hint }: Survey,
  height: (x: number, z: number) => number, score: (x: number, y: number, z: number) => number) {
  if (![minX, maxX, minZ, maxZ, stepX, stepZ, ...(hint ?? [])].every(Number.isSafeInteger) ||
      stepX < 1 || stepZ < 1 || minX > maxX || minZ > maxZ) {
    throw new RangeError('Expected ordered integer bounds, integer coordinates and positive steps.')
  }
  let best: [number, number, number] | undefined
  let high = -Infinity
  const probe = (x: number, z: number) => {
    const y = height(x, z)
    const rank = score(x, y, z)
    if (rank > high) {
      best = [x, y, z]
      high = rank
    }
  }
  for (let z = minZ; z <= maxZ; z += stepZ) {
    for (let x = minX; x <= maxX; x += stepX) probe(x, z)
  }
  const center = best ? [best[0], best[2]] : hint
  if (!center) return
  const [x, z] = center
  const dx = Math.max(1, Math.floor(stepX / 5)), dz = Math.max(1, Math.floor(stepZ / 5))
  for (let v = -stepZ; v <= stepZ; v += dz) {
    for (let u = -stepX; u <= stepX; u += dx) {
      if (x + u >= minX && x + u <= maxX && z + v >= minZ && z + v <= maxZ) probe(x + u, z + v)
    }
  }
  return best
}

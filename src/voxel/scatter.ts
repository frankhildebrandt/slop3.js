interface Terrain { data: Float32Array, size: number, x: number, z: number }

interface Layout {
  grid: number
  spacing: number
  jitter: number
  lift: number
  offsets: readonly (readonly [number, number])[]
  random: (x: number, z: number, lane: 0 | 1 | 2) => number
  chance: (quality: number) => number
}

/** Read floor and quality from RG. Pack XY and Z/quality into two BA pairs per site for s3SwarmCell. */
export function scatterPatches({ data, size, x, z }: Terrain, layout: Layout) {
  const { grid, spacing, jitter, lift, offsets, random, chance } = layout
  if (![size, grid].every(v => Number.isSafeInteger(v) && v > 0) || data.length !== size * size * 4
    || 2 * grid * grid > size * size || !Number.isSafeInteger(x) || !Number.isSafeInteger(z)) {
    throw new RangeError('Expected an integer origin and a square RGBA map with two texels per patch.')
  }
  if (!Number.isFinite(spacing) || spacing <= 0 || !(jitter >= 0 && jitter <= 1) || !Number.isFinite(lift)) {
    throw new RangeError('Expected positive spacing, jitter in [0, 1] and finite lift.')
  }
  const left = Math.floor(x / spacing), top = Math.floor(z / spacing)
  const margin = (1 - jitter) / 2
  let active = 0
  for (let i = 0; i < grid * grid; i++) {
    const cx = left + i % grid, cz = top + Math.floor(i / grid)
    const rootX = (cx + margin + jitter * random(cx, cz, 0)) * spacing
    const rootZ = (cz + margin + jitter * random(cx, cz, 1)) * spacing
    let bestX = rootX, bestZ = rootZ, floor = 0, quality = 0
    for (const [dx, dz] of offsets) {
      const px = rootX + dx, pz = rootZ + dz
      const ix = Math.floor(px) - x, iz = Math.floor(pz) - z
      if (ix < 0 || iz < 0 || ix >= size || iz >= size) continue
      const index = (ix + iz * size) * 4
      if (data[index + 1] <= quality) continue
      bestX = px
      bestZ = pz
      floor = data[index]
      quality = data[index + 1]
      if (quality === 1) break
    }
    const selected = quality > 0 && random(cx, cz, 2) < chance(quality)
    data[i * 8 + 2] = bestX
    data[i * 8 + 3] = floor + lift
    data[i * 8 + 6] = bestZ
    data[i * 8 + 7] = selected ? quality : 0
    if (selected) active++
  }
  return { x: left, z: top, active }
}

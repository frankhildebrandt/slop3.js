type Vec3 = [number, number, number]

/** Return the highest support surface within reach for which the whole body fits. */
export function supportHeight(nearY: number, reach: number, topAt: (y: number) => number | undefined,
  fits: (height: number) => boolean, tolerance = .01) {
  if (!Number.isFinite(nearY + reach) || reach < 0) throw new RangeError('Invalid vertical search.')
  for (let y = Math.floor(nearY + reach); y >= Math.floor(nearY - reach) - 1; y--) {
    const top = topAt(y)
    if (top === undefined || Math.abs(top - nearY) > reach + tolerance) continue
    if (fits(top)) return top
  }
}

/** Visit cell centers in square rings, north to south and west to east within a ring. */
export function ringStand([ax, , az]: Vec3, radius: number, height: (x: number, z: number) => number | undefined): Vec3 | undefined {
  if (!Number.isSafeInteger(radius) || radius < 0) throw new RangeError('Invalid search radius.')
  const cx = Math.floor(ax), cz = Math.floor(az)
  for (let ring = 0; ring <= radius; ring++) {
    for (let dz = -ring; dz <= ring; dz++) {
      for (let dx = -ring; dx <= ring; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== ring) continue
        const feet = height(cx + dx, cz + dz)
        if (feet !== undefined) return [cx + dx + .5, feet, cz + dz + .5]
      }
    }
  }
}

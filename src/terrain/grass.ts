export const grassStride = 7

export interface GrassPatch {
  x: number
  y: number
  z: number
  count: number
  vigor: number
  scale: number
  style: number
}

/** Append paired blades in a unit XZ cell. Sample by offset and lane, returning values in [0, 1). */
export function grassPatch(rows: number[], patch: GrassPatch, random: (offset: number, lane: number) => number) {
  const { x, y, z, count, vigor, scale, style } = patch
  if (!Number.isSafeInteger(count) || count < 0 || !(vigor >= 0 && vigor <= 1) || !(scale > 0) ||
      !Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z) || !Number.isFinite(scale) || !Number.isFinite(style)) {
    throw new RangeError('Expected a finite patch, nonnegative integer count, positive scale and vigor in [0, 1].')
  }
  let rootX = 0, rootZ = 0
  for (let blade = 0; blade < count; blade++) {
    if (blade % 2 === 0) {
      const tuft = blade / 2 * 47
      rootX = x + .16 + random(tuft, 643) * .68
      rootZ = z + .16 + random(tuft, 892) * .68
    }
    const offset = blade * 101
    const sx = random(offset, 315), sz = random(offset, 890)
    const size = random(offset, 238), angle = random(offset, 541) * Math.PI * 2
    const height = (.13 + size * (.17 + vigor * .22)) * scale
    rows.push(rootX + (sx - .5) * .18, y, rootZ + (sz - .5) * .18, height, angle, .011 + size * .015, style)
  }
}

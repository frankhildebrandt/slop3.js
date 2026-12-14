const angle = (cosine: number) => Math.acos(Math.min(1, Math.max(-1, cosine)))

/** Solve in the bend plane. Offset points the first bone away from the target, bend is zero at full reach. */
export function twoBone(upper: number, lower: number, reach: number, margin = 0) {
  if (!(margin >= 0 && margin < Math.min(upper, lower) && reach >= 0) || !Number.isFinite(upper + lower + reach)) {
    throw new RangeError('Expected positive lengths, nonnegative reach and a margin shorter than both links.')
  }
  const distance = Math.max(Math.abs(upper - lower) + margin, Math.min(upper + lower - margin, reach))
  if (!distance) return { distance, offset: Math.PI / 2, bend: Math.PI }
  const bend = Math.PI - angle((upper ** 2 + lower ** 2 - distance ** 2) / (2 * upper * lower))
  const offset = angle((upper ** 2 + distance ** 2 - lower ** 2) / (2 * upper * distance))
  return { distance, offset, bend }
}

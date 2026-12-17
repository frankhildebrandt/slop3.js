type Vec3 = [number, number, number]

/** Probe each leg at evenly spaced intervals including both endpoints. */
export function pathClear(points: readonly Vec3[], spacing: number, clear: (point: Vec3) => boolean) {
  if (!(spacing > 0) || !Number.isFinite(spacing)) throw new RangeError('Expected positive sample spacing.')
  for (let i = 1; i < points.length; i++) {
    const from = points[i - 1], to = points[i]
    const steps = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]) / spacing))
    for (let step = 0; step <= steps; step++) {
      const t = step / steps
      if (!clear([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t,
        from[2] + (to[2] - from[2]) * t])) return false
    }
  }
  return true
}

/** Test a yawed box against an upright square body centered horizontally at the supplied position. */
export function orientedOverlap([cx, cy, cz]: Vec3, yaw: number, width: number, halfLength: number,
  bottom: number, roof: number, [x, , z]: Vec3, [lo, hi]: [Vec3, Vec3]) {
  if (hi[1] <= cy + bottom || lo[1] >= cy + roof) return false
  const dx = x - cx, dz = z - cz, radius = hi[0] - x
  const cos = Math.cos(yaw), sin = Math.sin(yaw)
  const a = Math.abs(cos), b = Math.abs(sin)
  if (Math.abs(dx) >= radius + a * width + b * halfLength ||
    Math.abs(dz) >= radius + b * width + a * halfLength) return false
  const padding = radius * (a + b)
  return Math.abs(dx * cos - dz * sin) < width + padding && Math.abs(dx * sin + dz * cos) < halfLength + padding
}

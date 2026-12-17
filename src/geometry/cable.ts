type Vec3 = [number, number, number]

export interface Sag { ratio: number; maximum: number }

/** Quadratic sag scaled by horizontal span and capped at a maximum drop. */
export function spanPoint(a: Vec3, b: Vec3, t: number, sagLimits: Sag): Vec3 {
  const sag = Math.min(sagLimits.maximum, Math.hypot(b[0] - a[0], b[2] - a[2]) * sagLimits.ratio)
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * sag * t * (1 - t), a[2] + (b[2] - a[2]) * t]
}

/** Sample a suspended rope along a straight run of ordered attachment points. */
export function cablePoint(nodes: readonly Vec3[], progress: number, sag: Sag): Vec3 {
  if (!nodes.length) throw new RangeError('Expected rope attachments.')
  const valley = nodes[0], mountain = nodes[nodes.length - 1]
  if (progress <= 0) return [...nodes[0]]
  if (progress >= 1) return [...nodes[nodes.length - 1]]
  const total = Math.hypot(mountain[0] - valley[0], mountain[2] - valley[2])
  const distance = progress * total
  let start = 0
  for (let i = 1; i < nodes.length; i++) {
    const a = nodes[i - 1], b = nodes[i]
    const end = Math.hypot(b[0] - valley[0], b[2] - valley[2])
    if (end === start) continue
    if (distance <= end || i === nodes.length - 1) return spanPoint(a, b, Math.min(1, (distance - start) / (end - start)), sag)
    start = end
  }
  return [...nodes[0]]
}

export const turnLength = (radius: number, lead: number) => 2 * lead + Math.PI * radius

/** Follow the rope from the uphill lane behind the platform and back onto the downhill lane. */
export function terminalRopePoint(distance: number, radius: number, lead: number) {
  const angle = Math.max(0, Math.min(Math.PI, (distance - lead) / radius))
  const tangent = Math.min(distance, lead, turnLength(radius, lead) - distance)
  return {
    across: (Math.cos(angle) - 1) * radius,
    along: tangent + Math.sin(angle) * radius,
    angle,
  }
}

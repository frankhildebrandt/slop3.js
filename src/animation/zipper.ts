/**
 * Split a seam without stretching either tape. Distances start at the joined end.
 * Each tape bends through an arc of the given length, then follows its tangent.
 * The spread is the angle of one tape from the closed seam, in radians.
 */
export function zipper(length: number, bend: number, spread: number) {
  if (!(Number.isFinite(length) && bend > 0 && bend <= length && spread >= 0 && spread <= Math.PI / 2)) {
    throw new RangeError('Expected a positive bend no longer than the finite seam and a spread in [0, PI/2].')
  }
  return (open: number) => {
    if (!(open >= 0 && open <= 1)) throw new RangeError('Expected an opening in [0, 1].')
    const slider = length * (1 - open)
    return {
      slider,
      /** Mirror across and angle for the opposite tape. */
      point(distance: number) {
        if (!(distance >= 0 && distance <= length)) throw new RangeError('Expected a distance on the seam.')
        if (distance <= slider || spread === 0) return { along: distance, across: 0, angle: 0 }
        const arc = Math.min(bend, distance - slider)
        const tail = distance - slider - arc
        const angle = spread * (arc / bend)
        const half = angle / 2
        const chord = half === 0 ? arc : arc * (Math.sin(half) / half)
        return {
          along: slider + chord * Math.cos(half) + tail * Math.cos(angle),
          across: chord * Math.sin(half) + tail * Math.sin(angle),
          angle,
        }
      },
    }
  }
}

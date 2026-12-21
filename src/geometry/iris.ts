const bands = 12

/**
 * Rotate identical circular cutting edges about fixed pins on the unit rim.
 * The nearest point of each circle stays just inside the aperture. Intersect
 * that circle with the current ring to locate the exposed seam.
 */
function seam(opening: number) {
  const curvature = 1.4
  const gap = .84 * opening
  const distance = curvature - gap
  const power = gap * (curvature + distance)
  const angle = (r: number) => Math.acos((power - r * r) / (2 * distance * r))
  const pin = angle(1)
  return (r: number) => angle(r) - pin
}

/**
 * A front-facing XY iris with the opening measured as a fraction of the radius.
 * Points are XYZ triples. Each CCW triangle stores [a, b, c, blade]. Neighbours
 * share seam indices. Reuse indices between the closed fan and the empty pose.
 */
export function iris(blades: number, radius: number, opening: number) {
  if (!Number.isSafeInteger(blades) || blades < 3 || blades > 64) {
    throw new RangeError('Expected 3 to 64 blades.')
  }
  if (!(radius > 0 && Number.isFinite(radius) && opening >= 0 && opening <= 1)) {
    throw new RangeError('Expected a positive radius and an opening from 0 to 1.')
  }
  const points: number[] = [], triangles: number[] = []
  if (opening === 1) return { points, triangles }

  const width = Math.ceil(96 / blades), count = width * blades
  const turn = seam(opening)
  if (opening === 0) points.push(0, 0, 0)
  for (let row = opening === 0 ? 1 : 0; row <= bands; row++) {
    const r = opening + (1 - opening) * (row / bands)
    const rotation = turn(r), first = points.length / 3
    for (let i = 0; i < count; i++) {
      const t = rotation + i * (2 * Math.PI / count)
      points.push(radius * r * Math.cos(t), radius * r * Math.sin(t), 0)
      if (row === 0) continue
      const a = first + i, b = first + (i + 1) % count, blade = Math.floor(i / width)
      if (first === 1) triangles.push(0, a, b, blade)
      else triangles.push(a - count, a, b - count, blade, b - count, a, b, blade)
    }
  }
  return { points, triangles }
}

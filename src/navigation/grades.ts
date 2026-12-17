export interface GradePoint { x: number; z: number }
const gap = (a: GradePoint, b: GradePoint) => Math.hypot(a.x - b.x, a.z - b.z)

/** Carry each elevation limit forward and backward, including around the closing turn of the circuit. */
export function rampEnvelope(points: readonly GradePoint[], limits: number[], bound: 'floor' | 'ceiling', run: number) {
  const n = points.length
  if (!(run > 0) || n !== limits.length) throw new RangeError('Expected positive run and matching limits.')
  for (const dir of [1, -1]) {
    let prev = dir === 1 ? n - 1 : 0
    for (let j = 0; j < n * 2; j++) {
      const i = dir === 1 ? j % n : n - 1 - j % n
      const rise = Math.hypot(points[prev].x - points[i].x, points[prev].z - points[i].z) / run
      limits[i] = bound === 'floor' ? Math.max(limits[i], limits[prev] - rise) : Math.min(limits[i], limits[prev] + rise)
      prev = i
    }
  }
  return limits
}

/** Average the terrain along the railway so a single hill or hollow does not set the track elevation. */
export function terrainGuide(points: readonly GradePoint[], targets: readonly number[], surveyRadius: number, preferredRun: number) {
  if (!(surveyRadius > 0) || points.length !== targets.length) throw new RangeError('Invalid survey.')
  const halfCircuit = Math.floor((points.length - 1) / 2)
  const average = points.map((point, i) => {
    let sum = targets[i], weight = 1
    for (const dir of [-1, 1]) {
      let distance = 0, previous = point, j = i
      for (let step = 1; step <= halfCircuit; step++) {
        j = (j + dir + points.length) % points.length
        distance += gap(previous, points[j])
        if (distance >= surveyRadius) break
        const influence = 1 - distance / surveyRadius
        sum += influence * targets[j]
        weight += influence
        previous = points[j]
      }
    }
    return sum / weight
  })
  return rampEnvelope(points, average, 'ceiling', preferredRun)
}

/** Join successive fixed levels along the closed track, spreading any unavoidable climb over the entire run. */
export function alignRunningGrade(points: readonly GradePoint[], anchors: readonly (number | undefined)[], preferredRun: number, guide?: readonly number[]) {
  if (!(preferredRun > 0) || points.length !== anchors.length || guide && guide.length !== points.length) {
    throw new RangeError('Invalid grade inputs.')
  }
  const heights = [...(guide ?? [])]
  const fixed = anchors.flatMap((height, i) => height === undefined ? [] : [i])
  if (!fixed.length) return heights
  const count = points.length
  const distances = [0]
  for (let i = 1; i <= count; i++) distances.push(distances[i - 1] + gap(points[i - 1], points[i % count]))
  const along = (i: number) => i < count ? distances[i] : distances[count] + distances[i - count]
  for (const [k, start] of fixed.entries()) {
    const end = fixed[k + 1] ?? fixed[0] + count
    const from = anchors[start]!, to = anchors[end % count]!
    const length = along(end) - along(start)
    if (!length) {
      for (let j = start; j < end; j++) heights[j % count] = from
      continue
    }
    const slope = Math.max(1 / preferredRun, Math.abs(to - from) / length)
    heights[start] = from
    for (let j = start + 1; j < end; j++) {
      const i = j % count, distance = along(j) - along(start), remaining = length - distance
      const lower = Math.max(from - slope * distance, to - slope * remaining)
      const upper = Math.min(from + slope * distance, to + slope * remaining)
      heights[i] = guide ? Math.max(lower, Math.min(upper, guide[i])) : from + (to - from) * distance / length
    }
  }
  return heights
}

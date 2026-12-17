import { GridTrack } from 'slop3.js/geometry/grid-track'
import { rampEnvelope } from 'slop3.js/navigation/grades'
import { profileHeight } from 'slop3.js/navigation/track-profile'
import { measureCircuit, railGap, railWindows } from 'slop3.js/navigation/circuits'
import type { Animation } from '../miniature.js'

const nodes: [number, number][] = [[-10, -2], [0, -2], [0, 2], [10, 2]]
export const spans = 96
export const controls = spans + 3

/** Both ends of every span share the same position, tangent and height as the adjacent rail. */
export const animate: Animation = () => {
  const rail = new GridTrack(nodes, 1.95)
  const circuit = measureCircuit([...nodes, [10, -6], [-10, -6], nodes[0]])
  const signal = railWindows([circuit], [-1.62, -2.35, -1.38, -1.65])
  const survey = Array.from({ length: spans + 1 }, (_, i) => {
    const [x, z] = rail.at(i * rail.length / spans)
    return { x, z }
  })
  const curve = { from: [0, 0], to: [rail.length, 0], heights: [] as number[] } as const
  let grade = -1, hill = -1
  function pose(a: number) {
    const [x, z] = rail.at(a)
    const b = rail.at(a - .018), c = rail.at(a + .018)
    return [x - .5, profileHeight(curve, a), z - .5, Math.atan2(c[1] - b[1], c[0] - b[0])]
  }
  return (data, values, time) => {
    if (grade !== values[9] || hill !== values[10]) {
      grade = values[9]
      hill = values[10]
      const limits = survey.map(p => hill * 1.47 * Math.exp(-.32 * (p.x - 1) ** 2))
      const heights = rampEnvelope(survey, limits, 'floor', 2.3 + grade * 8)
      curve.heights.splice(0, curve.heights.length, ...heights)
      data.set(pose(8.5), 4)
      for (let i = 0; i <= spans; i++) data.set(pose(i * rail.length / spans), 8 + i * 4)
    }
    const distance = 7.1 + 9.8 * values[8] + .786 * Math.sin(time * .65)
    const a = pose(distance - .594), b = pose(distance + .594)
    const x = (a[0] + b[0]) / 2, z = (a[2] + b[2]) / 2
    const yaw = Math.atan2(b[2] - a[2], b[0] - a[0])
    const pitch = Math.atan2(b[1] - a[1], Math.hypot(b[0] - a[0], b[2] - a[2]))
    const occupation = railWindows([circuit], [x, z, x, z], .891)
    data.set([x, (a[1] + b[1]) / 2, z, yaw])
    data.set([railGap(occupation, signal), 4 * values[11], pitch, 0], controls * 4)
  }
}

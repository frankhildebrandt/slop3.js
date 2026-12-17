import { GridTrack } from 'slop3.js/geometry/grid-track'
import { rampEnvelope } from 'slop3.js/navigation/grades'
import { profileHeight } from 'slop3.js/navigation/track-profile'
import { measureCircuit, railGap, railWindows } from 'slop3.js/navigation/circuits'
import type { Animation } from '../miniature.js'

const nodes: [number, number][] = [[-6, -2], [0, -2], [0, 2], [6, 2]]

export const animate: Animation = () => {
  const rail = new GridTrack(nodes, 1.95)
  const circuit = measureCircuit([...nodes, [6, -6], [-6, -6], nodes[0]])
  const signal = railWindows([circuit], [-1.62, -2.35, -1.38, -1.65])
  const survey = Array.from({ length: 65 }, (_, i) => {
    const [x, z] = rail.at(i / 4)
    return { x, z }
  })
  const curve = { from: [0, 0], to: [16, 0], heights: [] as number[] } as const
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
      curve.heights.splice(0, 65, ...heights)
      data.set(pose(4.5), 4)
      for (let i = 0; i < 64; i++) data.set(pose(i * .25 + .125), 8 + i * 4)
    }
    const distance = 3.1 + 9.8 * values[8] + .786 * Math.sin(time * .65)
    const car = pose(distance)
    const [x, , z] = car
    const occupation = railWindows([circuit], [x, z, x, z], .891)
    data.set(car)
    data.set([railGap(occupation, signal), 4 * values[11], 0, 0], 264)
  }
}

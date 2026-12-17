import { ThreatTable } from 'slop3.js/simulation/threat'
import { Neighborhood } from 'slop3.js/navigation/neighbors'
import { clearSight } from 'slop3.js/voxel/sight'
import { cylinderEntry } from 'slop3.js/geometry/intersections'
import type { Animation } from '../miniature.js'

/** Screen the school against a reef and track the highest-ranked visible swimmer. */
export const animate: Animation = () => {
  const school = new Neighborhood<number>(1)
  const fish = Array.from({ length: 9 }, (_, i): [number, number] => [1.86 + .384 * (i % 3), (i - 4) * .316])
  fish.forEach((point, i) => school.add(point, i))
  const scores = new ThreatTable<number>(1)
  return (data, values, time) => {
    scores.clear()
    const reef = Math.round(6 - 9 * values[10])
    const visible = school.nearby([0, 0], 1.89 + 1.42 * values[9])
    for (const i of visible) {
      const [x, y] = fish[i]
      if (clearSight([0, .5, 0], [x*10, y*10, 0], 48, (x, y) => x === 14 && y <= reef - 3)) {
        scores.add(i, 10 - Math.abs(i - 8 * values[8]))
      }
    }
    const focus = scores.target(undefined, time) ?? -1
    const radius = .14 + .66 * values[11]
    const entry = cylinderEntry([0, .871, 0], [1, 0, 0], { x: 1.173, z: 0, radius, low: .21, high: 1.51 })
    const angle = focus < 0 ? 0 : Math.atan2(fish[focus][1], fish[focus][0])
    data.set([angle, focus, 1.173 - (entry ?? 1.173), reef])
    data.set([.234 * Math.sin(time), .113 * Math.cos(.869 * time), 0, 0], 4)
    fish.forEach(([x, y], i) => data.set([x + .22 * Math.sin(time + i * .71), y + .083 * Math.sin(time * 2 + i),
      .5 * Math.cos(i * 16), scores.has(i) ? 1 : 0], 8 + i * 4))
  }
}

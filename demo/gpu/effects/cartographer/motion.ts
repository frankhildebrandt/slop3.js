import { pointOnCourse } from 'slop3.js/navigation/course'
import { ChartViewport } from 'slop3.js/navigation/viewport'
import { IslandShape } from 'slop3.js/terrain/islands'
import { CoastalProfile } from 'slop3.js/terrain/coast'
import type { Animation } from '../miniature.js'

/** Resample the sea floor only when tide or shelf depth changes. The viewport pans independently. */
export const animate: Animation = () => {
  const view = new ChartViewport()
  view.width = 256
  view.height = 192
  const islands = new IslandShape(54, 256, 'archipelago', 192)
  const map = Array.from({ length: 64 * 48 }, (_, index) => {
    const x = index % 64 * 4 - 128, z = (index >> 6) * 4 - 96
    return { level: islands.inlandDistance(x, z), edge: Math.min(128 - Math.abs(x), 96 - Math.abs(z)) }
  })
  let tide = -1, shelf = -1
  return (data, values, time) => {
    view.scale = .743 + .672 * values[9]
    view.center = [5, -42 + Math.cos(time * .1) * 2]
    const course = 360 * values[8]
    const origin: [number, number] = [9, -53]
    const reach = Math.min(46, 69 / view.scale, 78 * values[0] / (values[1] * view.scale))
    const start = view.project(pointOnCourse(origin, course, -reach))
    const end = view.project(pointOnCourse(origin, course, reach))
    const [x, y] = view.project(pointOnCourse(origin, course, 25 * (values[3] - .5) + 5 * Math.sin(time * .31)))
    data.set([x / 192 - 2 / 3, .5 - y / 192, course * Math.PI / 180, view.scale])
    data.set([start[0] - 128, 96 - start[1], end[0] - 128, 96 - end[1]], 4)
    data.set([...view.center, values[10], values[11]], 8)
    if (tide === values[10] && shelf === values[11]) return
    tide = values[10]
    shelf = values[11]
    const bed = new CoastalProfile(0, -5 - 17 * shelf, -53)
    map.forEach(({ level, edge }, i) => {
      const d = level + 9 - 18 * tide
      data[12 + i] = d < -12 ? bed.floor(d, edge) : bed.coast(d, 24)
    })
  }
}

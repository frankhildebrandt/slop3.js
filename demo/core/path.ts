import { trail } from '../../examples/geometry-path.js'
import type { DemoContext } from '../context.js'
import { belowStats, still } from '../still.js'
import { marker, stroke } from './route-drawing.js'

export default function pathDemo(demo: DemoContext) {
  const bend = demo.slider('Bend', -144, 145, 110), steps = demo.slider('Intervals', 5, 38, 17)
  const position = demo.slider('Distance %', 0, 100, 62)
  still(demo, [bend, steps, position], (ctx, y, count, percent) => {
    belowStats(ctx)
    const { points, path, markers } = trail(y, count)
    const here = path.at(percent * path.length / 100)
    stroke(ctx, [...points], 24, '#0d1b39')
    stroke(ctx, [...points], 12, '#4170a5')
    stroke(ctx, [...points.slice(0, here.index + 1), [here.x, here.y]], 12, '#29c1c4')
    for (const point of points) marker(ctx, point, 13, '#3e95d2')
    for (const { x, y } of markers) marker(ctx, [x, y], 5, '#c6ffff')
    marker(ctx, [here.x, here.y], 22, '#ffb73350')
    marker(ctx, [here.x, here.y], 12, '#ffbf58')
    marker(ctx, [here.x, here.y], 5, 'white')
    demo.stats({ Length: path.length.toFixed(1), Segment: here.index + 1, Interval: (path.length / count).toFixed(1) })
  })
}

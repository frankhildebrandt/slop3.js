import { slope } from '../../examples/terrain-blend.js'
import { fitDiagram } from '../core/light-drawing.js'
import { marker } from '../core/route-drawing.js'
import type { DemoContext } from '../context.js'
import type { Point } from '../drawing.js'
import { still } from '../still.js'
import { polygon } from './drawing.js'

export default function blend(demo: DemoContext) {
  const lift = demo.slider('Height', 0, 9, 6), steps = demo.slider('Segments', 2, 16, 9)
  const corner = demo.toggle('Corner only', false)
  still(demo, [lift, steps, () => Number(corner())], (ctx, height, n, diagonal) => {
    fitDiagram(ctx)
    const samples = slope(n, 1, !!diagonal)
    const points: Point[] = samples.map(({ x, z, weight }) => [
      (x - z) * 244 / n, (x + z - n) * 84 / n + (weight - .5) * height * 18,
    ])
    for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) {
      const i = v * (n + 1) + u
      const w = samples[i].weight
      polygon(ctx, [points[i], points[i + 1], points[i + 2 + n], points[i + 1 + n]],
        'hsl(' + (42 + w * 173) + ' 82% ' + (68 - w * 26) + '%)')
    }
    samples.forEach((p, i) => { if (p.rim) marker(ctx, points[i], 4, '#abedff') })
    demo.stats({ Samples: samples.length, 'Snapped rim': samples.filter(p => p.rim).length })
  })
}

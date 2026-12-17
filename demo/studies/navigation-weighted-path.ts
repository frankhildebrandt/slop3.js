import { atlas, rail } from './atlas.js'
import { crossings } from '../../examples/navigation-weighted-path.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke, marker } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { plate, trace } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const tollInput = demo.slider('Bridge cost', 1, 10, 2)
  const attemptsInput = demo.slider('Visit limit', 2, 14, 12)
  still(demo, [tollInput, attemptsInput], (ctx, toll, attempts) => {
    fitDiagram(ctx)
    const path = crossings(toll, attempts)
    const stops: Point[] = Array.from({ length: 9 }, (_, i) => [(i - 4) * 62, 89 - 163 * Math.cos((i - 4) * .32) ** 4])
    atlas(ctx)
    rail(ctx, stops)
    rail(ctx, [stops[2], stops[6]])
    stroke(ctx, [stops[2], stops[6]], 6, gem[4])
    if (path) trace(ctx, path.map(i => stops[i]), gem[1])
    stops.forEach((point, i) => {
      marker(ctx, point, 18, path?.includes(i) ? gem[1] : '#a9bdcc')
      marker(ctx, point, 15, '#132844')
      label(ctx, point, String(i), '#edfaff', 18)
    })
    plate(ctx, -73, 82, 146, 37, '#061528dc', 7)
    label(ctx, [0, 101], 'Bridge  ' + toll, gem[4], 19)
    for (let i = 0; i < 14; i++) plate(ctx, 10 * i - 68, 128, 7, 11, i < attempts ? gem[1] : '#adcbdd55', 2)
    demo.stats({ Stops: path?.length ?? 0, Route: !path ? 'Over budget' : path.includes(4) ? 'Detour' : 'Bridge' })
  })
}

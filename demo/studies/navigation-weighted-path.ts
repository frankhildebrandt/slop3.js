import { crossings } from '../../examples/navigation-weighted-path.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke, marker } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { trace } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const tollInput = demo.slider('Bridge cost', 1, 10, 2)
  const attemptsInput = demo.slider('Visit limit', 2, 14, 12)
  still(demo, [tollInput, attemptsInput], (ctx, toll, attempts) => {
    fitDiagram(ctx)
    const path = crossings(toll, attempts)
    const stops: Point[] = Array.from({ length: 9 }, (_, i) => [(i - 4) * 62, 89 - 163 * Math.cos((i - 4) * .32) ** 4])
    stroke(ctx, stops, 13, gem[0])
    stroke(ctx, [stops[2], stops[6]], 6, gem[4])
    if (path) trace(ctx, path.map(i => stops[i]), gem[1])
    stops.forEach((point, i) => {
      marker(ctx, point, 15, path?.includes(i) ? gem[2] : gem[0])
      label(ctx, point, String(i))
    })
    label(ctx, [0, 68], 'Bridge  ' + toll, gem[4])
    demo.stats({ Stops: path?.length ?? 0, Route: !path ? 'Over budget' : path.includes(4) ? 'Detour' : 'Bridge' })
  })
}

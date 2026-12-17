import { slope } from '../../examples/physics-airflow.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { polygon } from '../terrain/drawing.js'
import { trace } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const heightInput = demo.slider('Clearance', 4, 90, 25, 1)
  const eastInput = demo.slider('Wind', -1, 1, 0.82, 0.02)
  still(demo, [heightInput, eastInput], (ctx, height, east) => {
    fitDiagram(ctx)
    const flow = slope(east, height)
    const land: Point[] = flow.map(p => [p.x * 1.7, 126 - p.ground * 1.5])
    polygon(ctx, [...land, [238, 140], [-238, 140]], gem[0])
    trace(ctx, land, gem[2])
    const wind: Point[] = []
    for (const { x, ground, up } of flow) {
      const y = 126 - (height + ground) * 1.5
      const top: Point = [x * 1.7, y - up * 11]
      stroke(ctx, [[top[0], y], top], 4, up > 0 ? gem[1] : gem[3])
      wind.push(top)
    }
    trace(ctx, wind, gem[6])
    demo.stats({ 'Ridge lift': Math.max(...flow.map(p => p.up)).toFixed(2), Wind: east })
  })
}

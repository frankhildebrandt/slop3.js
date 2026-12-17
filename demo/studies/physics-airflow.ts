import { slope } from '../../examples/physics-airflow.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { alpine, hillside, trail } from './alpine.js'
import { paint, wash } from './paint.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const heightInput = demo.slider('Clearance', 4, 90, 25, 1)
  const eastInput = demo.slider('Wind', -1, 1, 0.82, 0.02)
  still(demo, [heightInput, eastInput], (ctx, height, east) => {
    fitDiagram(ctx)
    alpine(ctx)
    const flow = slope(east, height)
    const land: Point[] = flow.map(p => [p.x * 1.85, 121 - p.ground * 1.38])
    hillside(ctx, land, wash(ctx, 22, 185, '#779e7a', '#295664', '#0d213c'))
    for (const [x, y] of land) {
      paint(ctx, [[x, y + 4], [x + 4, y + 7], [x + x * .26, y + 52]], '#fff3ba24')
    }
    trail(ctx, land, '#c2d890')
    const wind: Point[] = []
    for (const { x, ground, up } of flow) {
      const y = 121 - (height + ground) * 1.38
      const top: Point = [x * 1.85, y - up * 10]
      const stem: Point[] = [[top[0], y], top]
      stroke(ctx, stem, 6, '#1427498c')
      stroke(ctx, stem, 3.2, up > 0 ? gem[1] : gem[3])
      wind.push(top)
    }
    trail(ctx, wind, gem[6])
    demo.stats({ 'Ridge lift': Math.max(...flow.map(p => p.up)).toFixed(2), Wind: east })
  })
}

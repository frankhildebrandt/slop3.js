import { choose } from '../../examples/simulation-threat.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { marker } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { trace } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const scoreInput = demo.slider('East score', 0, 24, 13)
  const leadInput = demo.slider('Lead factor', 1, 2, 1.4, 0.05)
  still(demo, [scoreInput, leadInput], (ctx, score, lead) => {
    fitDiagram(ctx)
    const target = choose(score, lead)
    const east: Point = [196, 60], north: Point = [-68, -110], origin: Point = [-68, 60]
    for (const [at, value, name] of [[east, score, 'EAST'], [north, 10, 'NORTH']] as const) {
      marker(ctx, at, 13 + value * 1.65, gem[0])
      label(ctx, [at[0], at[1] + 68], name, gem[6])
    }
    trace(ctx, [origin, target === 'east' ? east : north], gem[4], 0)
    label(ctx, north, '10')
    label(ctx, east, String(score))
    demo.stats({ Target: target ?? '—', Threshold: (lead * 10).toFixed(1) })
  })
}

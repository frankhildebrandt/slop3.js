import { choose } from '../../examples/simulation-threat.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const scoreInput = demo.slider('East score', 0, 24, 13)
  const leadInput = demo.slider('Lead factor', 1, 2, 1.4, 0.05)
  still(demo, [scoreInput, leadInput], (ctx, score, lead) => {
    fitDiagram(ctx)
    const target = choose(score, lead)
    const gate = 10 * lead
    for (const [name, value, y] of [['north', 10, -63], ['east', score, 58]] as const) {
      const current = name === target
      const color = current ? gem[1] : gem[2]
      label(ctx, [-193, y - 47], name.toUpperCase(), color, 19)
      label(ctx, [207, y - 47], String(value), '#fff', 22)
      plate(ctx, -234, y - 18, 468, 36, '#567aad4d')
      if (value) plate(ctx, -234, y - 18, value * 19.5, 36, color)
      if (current) label(ctx, [-140, y + 1], 'TARGET', '#132549', 17)
    }
    const x = -234 + gate * 19.5
    stroke(ctx, [[x, 34], [x, 109]], 4, gem[4])
    label(ctx, [x, 134], 'Lead ' + gate.toFixed(1), gem[4], 20)
    demo.stats({ Target: target ?? '—', Threshold: gate.toFixed(1) })
  })
}

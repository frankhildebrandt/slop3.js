import { profile } from '../../examples/terrain-relief.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem } from './blocks.js'
import { samples } from './scales.js'
import { alpine, trail } from './alpine.js'
import { paint } from './paint.js'
import { bedrock } from './geology.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const stepInput = demo.slider('Step height', 2, 12, 7)
  const gainInput = demo.slider('Canyon depth', 4, 28, 21)
  still(demo, [stepInput, gainInput], (ctx, step, gain) => {
    fitDiagram(ctx)
    const land = profile(step, gain)
    alpine(ctx, true)
    const surface = samples(land.map(v => v.height), 123, 7)
    const steps = samples(land.map(v => v.terraces), 123, 7)
    const rim: Point[] = []
    steps.forEach(([x, y], i) => rim.push([x, y], [steps[i + 1]?.[0] ?? x, y]))
    bedrock(ctx, rim)
    paint(ctx, [...rim, ...surface.slice().reverse()], '#ffce747a')
    trail(ctx, rim, gem[3])
    ctx.setLineDash([6, 4])
    trail(ctx, surface, gem[4])
    demo.stats({ Columns: land.length, Floor: Math.min(...land.map(s => s.height)).toFixed(2) })
  })
}

import { profile } from '../../examples/terrain-relief.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem } from './blocks.js'
import { grid, trace, samples } from './scales.js'

export default function preview(demo: DemoContext) {
  const stepInput = demo.slider('Step height', 2, 12, 7)
  const gainInput = demo.slider('Canyon depth', 4, 28, 21)
  still(demo, [stepInput, gainInput], (ctx, step, gain) => {
    fitDiagram(ctx)
    const land = profile(step, gain)
    grid(ctx)
    land.forEach(({ terraces, cover }, i) => {
      const h = terraces * 7
      ctx.fillStyle = cover > .63 ? '#ad705e' : '#604577'
      ctx.fillRect(i * 3.8 - 243, 123 - h, 4.1, h)
    })
    trace(ctx, samples(land.map(v => v.height), 123, 7), gem[4])
    trace(ctx, samples(land.map(v => v.terraces), 123, 7), gem[3])
    demo.stats({ Columns: land.length, Floor: Math.min(...land.map(s => s.height)).toFixed(2) })
  })
}

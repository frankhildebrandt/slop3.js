import { travel } from '../../examples/animation-interpolation.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem } from './blocks.js'
import { grid, trace, samples } from './scales.js'

export default function preview(demo: DemoContext) {
  const progressInput = demo.slider('Progress', 0, 1, 0.72, 0.01)
  still(demo, [progressInput], (ctx, progress) => {
    fitDiagram(ctx)
    grid(ctx)
    const rows = Array.from({ length: 101 }, (_, i) => travel(i / 100))
    const cursor = Math.round(progress * 100)
    trace(ctx, samples(rows.map(row => row.linear), 116, 232), gem[2], cursor)
    trace(ctx, samples(rows.map(row => row.eased), 116, 232), gem[1], cursor)
    trace(ctx, samples(rows.map(row => row.opacity), 116, 232), gem[4], cursor)
    const result = travel(progress)
    demo.stats({ Linear: result.linear.toFixed(2), Eased: result.eased.toFixed(3), Opacity: result.opacity.toFixed(2) })
  })
}

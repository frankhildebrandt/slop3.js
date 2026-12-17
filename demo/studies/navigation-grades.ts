import { grade } from '../../examples/navigation-grades.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem, label } from './blocks.js'
import { grid, trace, samples } from './scales.js'

export default function preview(demo: DemoContext) {
  const peakInput = demo.slider('Summit', 4, 28, 21)
  const runInput = demo.slider('Grade run', 2, 15, 7)
  still(demo, [peakInput, runInput], (ctx, peak, run) => {
    fitDiagram(ctx)
    const { terrain, floor, route } = grade(peak, run)
    grid(ctx)
    trace(ctx, samples(terrain, 115, 8), gem[2])
    trace(ctx, samples(floor, 115, 8), gem[5])
    trace(ctx, samples(route, 115, 8), gem[1])
    label(ctx, [-166, -132], 'LAND', gem[2])
    label(ctx, [0, -132], 'FLOOR', gem[5])
    label(ctx, [166, -132], 'TRACK', gem[1])
    demo.stats({ Summit: peak, 'Track peak': Math.max(...route).toFixed(2) })
  })
}

import { position } from '../../examples/simulation-snapshots.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem, label } from './blocks.js'
import { grid, trace, samples } from './scales.js'

export default function preview(demo: DemoContext) {
  const gapInput = demo.slider('Snapshot gap (s)', 0.04, 0.48, 0.21, 0.01)
  const progressInput = demo.slider('Elapsed (s)', 0, 0.5, 0.12, 0.005)
  still(demo, [gapInput, progressInput], (ctx, gap, progress) => {
    fitDiagram(ctx)
    grid(ctx)
    const poses = Array.from({ length: 101 }, (_, i) => position(i / 200, gap)!)
    trace(ctx, samples(poses, 83, 16.6), gap < .3 ? gem[1] : gem[4], Math.round(progress * 200))
    const value = position(progress, gap)!
    label(ctx, [0, 120], gap < .3 ? 'INTERPOLATING' : 'LATEST POSE')
    demo.stats({ Position: value.toFixed(2), Gap: gap })
  })
}

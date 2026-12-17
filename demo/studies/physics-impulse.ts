import { impulsePath } from '../../examples/physics-impulse.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem, label } from './blocks.js'
import { grid, plate, trace, samples } from './scales.js'

export default function preview(demo: DemoContext) {
  const speedInput = demo.slider('Push speed', 1, 12, 8, 0.1)
  const groundInput = demo.slider('Ground drag', 1, 16, 8, 0.25)
  still(demo, [speedInput, groundInput], (ctx, speed, ground) => {
    fitDiagram(ctx)
    const path = impulsePath(speed, ground)
    grid(ctx)
    plate(ctx, -119, -138, 361, 276, '#5d9aff1a')
    label(ctx, [-182, -112], 'AIR', gem[6])
    label(ctx, [174, -112], 'GROUND', gem[1])
    trace(ctx, samples(path, 120, 27), gem[1], 59)
    trace(ctx, samples(path, 120, 27).slice(0, 15), gem[6], 14)
    demo.stats({ Distance: path.at(-1)!.toFixed(2), Seconds: 1 })
  })
}

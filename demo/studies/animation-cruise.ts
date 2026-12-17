import { departure } from '../../examples/animation-cruise.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem } from './blocks.js'
import { grid, trace, samples } from './scales.js'

export default function preview(demo: DemoContext) {
  const speedInput = demo.slider('Cruise speed', 1.5, 3, 2.35, 0.05)
  const timeInput = demo.slider('Time', 0, 1, 0.5, 0.01)
  still(demo, [speedInput, timeInput], (ctx, speed, time) => {
    fitDiagram(ctx)
    grid(ctx)
    const leg = Array.from({ length: 101 }, (_, i) => departure(speed, i / 100))
    const cursor = Math.round(time * 100)
    trace(ctx, samples(leg.map(row => row.position), 120, 236), gem[1], cursor)
    trace(ctx, samples(leg.map(row => row.arrival), 120, 236), gem[4], cursor)
    const p = departure(speed, time)
    demo.stats({ Departure: p.position.toFixed(2), Approach: p.arrival.toFixed(2) })
  })
}

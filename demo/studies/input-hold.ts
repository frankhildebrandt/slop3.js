import { charge } from '../../examples/input-hold.js'
import { marker } from '../core/route-drawing.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, ring } from '../core/light-drawing.js'
import { gem, label } from './blocks.js'

export default function preview(demo: DemoContext) {
  const secondsInput = demo.slider('Hold (s)', 0, 3, 1.68, 0.01)
  const delayInput = demo.slider('First pulse (s)', 0, 1.5, 0.4, 0.05)
  still(demo, [secondsInput, delayInput], (ctx, seconds, delay) => {
    fitDiagram(ctx)
    const { progress, pulses } = charge(seconds, delay)
    ring(ctx, [0, -24], 99, gem[0], 21)
    ctx.beginPath()
    ctx.arc(0, -24, 99, -Math.PI / 2, Math.PI * (progress * 2 - .5))
    ctx.strokeStyle = gem[1]
    ctx.lineWidth = 19
    ctx.lineCap = 'round'
    ctx.stroke()
    label(ctx, [0, -22], Math.round(100 * progress) + '%', '#fff', 38)
    for (let i = 0; i < 13; i++) marker(ctx, [(i - 6) * 28, 130], 9, i < pulses ? gem[4] : gem[0])
    demo.stats({ Pulses: pulses, Seconds: seconds })
  })
}

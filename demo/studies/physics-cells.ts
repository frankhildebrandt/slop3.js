import { headroom } from '../../examples/physics-cells.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { gem } from './blocks.js'
import { plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const xInput = demo.slider('Body position', 0.5, 4.5, 1.35, 0.05)
  const heightInput = demo.slider('Height', 0.7, 2.4, 1.85, 0.05)
  still(demo, [xInput, heightInput], (ctx, x, height) => {
    fitDiagram(ctx)
    const { box, blocked } = headroom(x, height)
    const ink = blocked ? gem[3] : gem[1]
    for (let i = 0; i < 5; i++) plate(ctx, i * 92 - 228, 104, 88, 42, gem[0])
    plate(ctx, -46, -80, 92, 46, gem[4])
    plate(ctx, box[0][0] * 92 - 230, 104 - box[1][1] * 92, 55.2, height * 92, ink + 'cc', 13)
    const center = (x - 2.5) * 92
    glow(ctx, [center, 127 - height * 92], 18, ink)
    demo.stats({ Contact: blocked ? 'blocked' : 'clear', Ceiling: 1.5 })
  })
}

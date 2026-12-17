import { stairCamera } from '../../examples/camera-step-pose.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { stroke, marker } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const riseInput = demo.slider('Stair rise', 0.1, 0.8, 0.55, 0.01)
  const blendInput = demo.slider('Frame blend', 0, 1, 0.7, 0.01)
  still(demo, [riseInput, blendInput], (ctx, rise, blend) => {
    fitDiagram(ctx)
    const { body, eyeBase } = stairCamera(rise, blend)
    const x = body[0] * 360 - 180
    plate(ctx, -234, 99, 234, 34, gem[0])
    plate(ctx, 0, 99 - rise * 147, 234, rise * 147 + 34, gem[2])
    stroke(ctx, [[-180, 90], [180, 90 - rise * 147]], 3, gem[5])
    marker(ctx, [x, 90 - body[1] * 147], 12, gem[4])
    stroke(ctx, [[x, 90 - body[1] * 147], [x, -71 - eyeBase * 147]], 2, '#cde4ff7a')
    glow(ctx, [x, -71 - eyeBase * 147], 36, gem[1])
    demo.stats({ Body: body[1].toFixed(2), Camera: eyeBase.toFixed(2) })
  })
}

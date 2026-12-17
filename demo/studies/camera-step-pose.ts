import { stairCamera } from '../../examples/camera-step-pose.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { stroke, marker } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { hangar, platform } from './hangar.js'
import { plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const riseInput = demo.slider('Stair rise', 0.1, 0.8, 0.55, 0.01)
  const blendInput = demo.slider('Frame blend', 0, 1, 0.7, 0.01)
  still(demo, [riseInput, blendInput], (ctx, rise, blend) => {
    fitDiagram(ctx)
    const { body, eyeBase } = stairCamera(rise, blend)
    const x = body[0] * 360 - 180
    hangar(ctx)
    platform(ctx, -640, 99, 640)
    platform(ctx, 0, 99 - rise * 147, 640)
    stroke(ctx, [[-180, 90], [180, 90 - rise * 147]], 3, gem[5])
    marker(ctx, [x, 90 - body[1] * 147], 12, gem[4])
    stroke(ctx, [[x, 90 - body[1] * 147], [x, -40 - eyeBase * 147]], 2, '#cde4ff7a')
    const y = -40 - eyeBase * 147
    plate(ctx, x - 31, y - 18, 54, 36, '#f1a059', 8)
    plate(ctx, x - 22, y - 21, 21, 7, '#ecf1dc', 2)
    marker(ctx, [x, y], 16, '#151e38')
    glow(ctx, [x, y], 28, gem[1])
    demo.stats({ Body: body[1].toFixed(2), Camera: eyeBase.toFixed(2) })
  })
}

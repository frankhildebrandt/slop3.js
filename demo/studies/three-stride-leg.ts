import { step } from '../../examples/three-stride-leg.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke, marker } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const riseInput = demo.slider('Lift', 0, 0.6, 0.18, 0.01)
  const reachInput = demo.slider('Reach', -0.6, 0.6, 0.27, 0.01)
  const pitchInput = demo.slider('Pitch', -0.7, 0.7, 0.32, 0.01)
  still(demo, [riseInput, reachInput, pitchInput], (ctx, rise, reach, pitch) => {
    fitDiagram(ctx)
    const leg = step(rise, reach, pitch)
    const hip: Point = [0, -117]
    const extend = ([x, y]: Point, angle: number, len: number): Point => [x - len * Math.sin(angle), y + len * Math.cos(angle)]
    const knee = extend(hip, leg.thigh[0], 122)
    const ankle = extend(knee, leg.thigh[0] + leg.shin[0], 122)
    const heel = extend(ankle, pitch, 24)
    const pad = (z: number): Point => [heel[0] + z * Math.cos(pitch), heel[1] + z * Math.sin(pitch)]
    stroke(ctx, [[-217, 127], [224, 127]], 4, gem[0])
    stroke(ctx, [[-217, 127 - rise * 244], [224, 127 - rise * 244]], 2, gem[4])
    stroke(ctx, [hip, knee, ankle], 24, gem[2])
    stroke(ctx, [pad(-27), pad(41)], 14, gem[6])
    for (const joint of [hip, knee, ankle]) marker(ctx, joint, 13, gem[1])
    demo.stats({ Knee: Math.round(leg.shin[0] * 180 / Math.PI) + '°', Lift: rise })
  })
}

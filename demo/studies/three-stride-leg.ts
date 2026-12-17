import { step } from '../../examples/three-stride-leg.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { amber, cream, ice, ink, link, rivet, strut } from '../core/instruments.js'
import { hangar, platform } from './hangar.js'
import { oval } from './paint.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const riseInput = demo.slider('Lift', 0, 0.6, 0.18, 0.01)
  const reachInput = demo.slider('Reach', -0.6, 0.6, 0.27, 0.01)
  const pitchInput = demo.slider('Pitch', -0.7, 0.7, 0.32, 0.01)
  still(demo, [riseInput, reachInput, pitchInput], (ctx, rise, reach, pitch) => {
    fitDiagram(ctx)
    hangar(ctx)
    const leg = step(rise, reach, pitch)
    const hip: Point = [0, -117]
    const extend = ([x, y]: Point, angle: number, len: number): Point => [x - len * Math.sin(angle), y + len * Math.cos(angle)]
    const knee = extend(hip, leg.thigh[0], 122)
    const ankle = extend(knee, leg.thigh[0] + leg.shin[0], 122)
    const heel = extend(ankle, pitch, 24)
    const pad = (z: number): Point => [heel[0] + z * Math.cos(pitch), heel[1] + z * Math.sin(pitch)]
    platform(ctx, -550, 127, 1100)
    oval(ctx, [heel[0], 127], 67 / (1 + rise * 2), 5, '#000514a6')
    ctx.setLineDash([6, 8])
    stroke(ctx, [[-254, 127 - rise * 244], [254, 127 - rise * 244]], 2, amber)
    ctx.setLineDash([])
    link(ctx, -38, -127, 38, -127, ink, 33)
    link(ctx, -35, -131, 35, -131, ice, 19)
    strut(ctx, hip, knee, ice, 42)
    strut(ctx, knee, ankle, amber)
    stroke(ctx, [pad(-27), ankle, pad(41)], 14, '#7996a7')
    stroke(ctx, [pad(-27), pad(41)], 10, ink)
    stroke(ctx, [pad(-27), pad(41)], 4, '#a4ffef')
    rivet(ctx, ...hip, 25, ice)
    rivet(ctx, ...knee, 21, cream)
    rivet(ctx, ...ankle, 14, amber)
    demo.stats({ Knee: Math.round(leg.shin[0] * 180 / Math.PI) + '°', Lift: rise })
  })
}

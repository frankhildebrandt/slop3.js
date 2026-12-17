import { rig } from '../../examples/three-arm-reach.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, ring } from '../core/light-drawing.js'
import { amber, cream, ice, rivet, strut } from '../core/instruments.js'
import { hangar } from './hangar.js'
import { plate } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const xInput = demo.slider('Grip X', -0.9, 0.9, 0.57, 0.01)
  const yInput = demo.slider('Grip Y', -1, 0.5, -0.51, 0.01)
  still(demo, [xInput, yInput], (ctx, x, y) => {
    fitDiagram(ctx)
    hangar(ctx)
    plate(ctx, -22, -550, 44, 500, '#0e233a')
    plate(ctx, -16, -550, 32, 500, '#517088')
    plate(ctx, -9, -550, 6, 500, '#c6e4ee')
    const project = (u: number, v: number): Point => [195 * u, -45 - 195 * v]
    const [base, elbow, palm] = rig(x, y).map(v => project(v.x, v.y))
    strut(ctx, base, elbow, ice, 42)
    strut(ctx, elbow, palm, amber)
    rivet(ctx, ...base, 25, ice)
    rivet(ctx, ...elbow, 20, cream)
    rivet(ctx, ...palm, 12, amber)
    ring(ctx, project(x, y), 22, '#ff926b', 3)
    demo.stats({ Reach: Math.hypot(x, y).toFixed(2), Links: 2 })
  })
}

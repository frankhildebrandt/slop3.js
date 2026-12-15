import { landingStrip } from '../../examples/geometry-strip-distance.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { polygon } from '../terrain/drawing.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const eye = demo.slider('Eye X', -12, 12, 7)
  const height = demo.slider('Altitude', 0, 6, 4)
  still(demo, [eye, height], (ctx, eye, height) => {
    fitDiagram(ctx)
    const { distance, axis: { east, south } } = landingStrip(eye, height)
    const at = (x: number, y: number, z: number): Point => [19 * x, z * 13 - y * 17 + 15]
    const local = (x: number, z: number) => at(x * east - z * south, 0, z * east + x * south)
    polygon(ctx, [local(-7,-2), local(7,-2), local(7,2), local(-7,2)], gem[0], gem[1], 2)
    for (let i = -6; i < 7; i += 2) stroke(ctx, [local(i, 0), local(i + 1, 0)], 3, '#e2ffff')
    const a = Math.max(-7, Math.min(7, eye * east + 3 * south))
    const b = Math.max(-2, Math.min(2, 3 * east - eye * south))
    const p = at(eye, height, 3), foot = at(eye, 0, 3)
    stroke(ctx, [p, foot, local(a, b)], 2, gem[2])
    stroke(ctx, [p, local(a, b)], 3, gem[4])
    marker(ctx, local(a, b), 5, gem[1])
    glow(ctx, p, 33, gem[4])
    demo.stats({ Distance: distance.toFixed(2), Altitude: height })
  })
}

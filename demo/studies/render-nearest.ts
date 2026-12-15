import { beacons } from '../../examples/render-nearest.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow, ring } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'

export default function preview(demo: DemoContext) {
  const limit = demo.slider('Budget', 1, 15, 7)
  const eye = demo.slider('Eye X', -120, 120, 15)
  still(demo, [limit, eye], (ctx, limit, eye) => {
    fitDiagram(ctx)
    const { points, active } = beacons(eye, limit)
    ring(ctx, [eye, 0], active.at(-1)!.distance, gem[0])
    for (const { item } of active) stroke(ctx, [[eye, 0], [item.x, item.z]], 2, gem[1] + 'ab')
    for (const p of points) marker(ctx, [p.x, p.z], 6, gem[0])
    for (const { item } of active) glow(ctx, [item.x, item.z], 24, gem[1])
    glow(ctx, [eye, 0], 40, gem[4])
    demo.stats({ Selected: active.length, Candidates: points.length })
  })
}

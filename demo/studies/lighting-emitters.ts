import { lampPool } from '../../examples/lighting-emitters.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow, ring } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'

export default function preview(demo: DemoContext) {
  const eye = demo.slider('Eye X', -18, 18, 3)
  const radius = demo.slider('Particle radius', 2, 22, 6)
  still(demo, [eye, radius], (ctx, eye, radius) => {
    fitDiagram(ctx)
    const { lamps, pool } = lampPool(eye, radius)
    label(ctx, [0, -130], 'Reach', gem[1])
    label(ctx, [0, 135], 'Nearby particles', gem[4])
    for (const lamp of lamps) {
      const x = lamp.location[0] * 11
      const lit = pool.lights.includes(lamp), hot = pool.particles.includes(lamp)
      stroke(ctx, [[x, 35], [x, -45]], 4, gem[0])
      if (lit) glow(ctx, [x, -48], lamp.reach * 13, gem[1])
      else marker(ctx, [x, -48], 6, gem[0])
      if (hot) {
        for (let i = 0; i < 6; i++) marker(ctx, [x + Math.sin(i * 21) * 11, 85 - i * 10], 5 - i * .6, gem[4])
      } else if (lamp.particles) ring(ctx, [x, 82], 5, gem[0])
    }
    glow(ctx, [eye * 11, 0], 34, gem[3])
    demo.stats({ Lights: pool.lights.length, Embers: pool.particles.length })
  })
}

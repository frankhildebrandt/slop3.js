import { fountain } from '../../examples/animation-particles.js'
import type { DemoContext } from '../context.js'
import { belowStats, still } from '../still.js'
import { marker, stroke } from './route-drawing.js'

export default function particles(demo: DemoContext) {
  const age = demo.slider('Time (ms)', 100, 2060, 990), gravity = demo.slider('Gravity', 125, 390, 260)
  const count = demo.slider('Emissions', 8, 145, 70)
  still(demo, [age, gravity, count], (ctx, ms, g, n) => {
    belowStats(ctx)
    ctx.translate(0, 160)
    const pool = fountain(n, g)
    const steps = Math.ceil(.06 * ms)
    const scale = Math.min(.89, 320 / (432 ** 2 / (2 * g)))
    ctx.globalCompositeOperation = 'lighter'
    for (let i = 0; i < steps; i++) {
      pool.update(ms / (1000 * steps))
      for (const { position: [x, y], lifetime } of pool.items) {
        const shade = lifetime < 1.8 ? '#ff973d' : '#3eeaff'
        marker(ctx, [x, -y * scale], 2.9, shade + (i > steps - 14 ? '47' : '18'))
        if (i === steps - 1) {
          marker(ctx, [x, -y * scale], 11, shade + '50')
          marker(ctx, [x, -y * scale], 4, shade)
        }
      }
    }
    ctx.globalCompositeOperation = 'source-over'
    stroke(ctx, [[-72, 3], [72, 3]], 9, '#5ab5da')
    demo.stats({ Emitted: n, Alive: pool.items.length, Time: ms / 1000 + ' s' })
  })
}

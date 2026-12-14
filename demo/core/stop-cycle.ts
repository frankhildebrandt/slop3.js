import { service } from '../../examples/animation-stop-cycle.js'
import type { DemoContext } from '../context.js'
import type { Point } from '../drawing.js'
import { belowStats, still } from '../still.js'
import { marker, stroke } from './route-drawing.js'

const colors = ['#61eada', '#fb906a', '#bea4ff']
const point = (i: number): Point => [183 * Math.sin(i * 2 * Math.PI / 3), 7 - 139 * Math.cos(i * 2 * Math.PI / 3)]

export default function cycle(demo: DemoContext) {
  const seconds = demo.slider('Clock', -10, 36, 5), wait = demo.slider('Wait per stop', 0, 6, 2)
  still(demo, [seconds, wait], (ctx, time, dwell) => {
    belowStats(ctx)
    const loop = service(dwell), { index, atStation, elapsed } = loop.at(time)
    const line = [0, 1, 2, 3].map(point)
    stroke(ctx, line, 18, '#0c1935')
    stroke(ctx, line, 8, '#527495')
    const [x, y] = point(index), [nx, ny] = point(index + 1)
    const next = loop.journey(time, 1).upcoming[0]
    const travel = loop.arrival(next, time) - time + elapsed
    const f = atStation ? 0 : elapsed / travel
    const now: Point = [x + (nx - x) * f, y + (ny - y) * f]
    stroke(ctx, [[x, y], now], 8, colors[index])
    ctx.font = 'bold 20px system-ui'
    ctx.textAlign = 'center'
    for (const [i, id] of ['Dock', 'Market', 'Park'].entries()) {
      const p = point(i)
      marker(ctx, p, 20, colors[i])
      marker(ctx, p, 13, '#0d213d')
      ctx.fillStyle = colors[i]
      ctx.fillText(id, p[0], p[1] + (i === 0 ? -31 : 46))
    }
    marker(ctx, now, 14, '#fff7cc')
    for (let i = 0; i < 120; i++) {
      const visit = loop.at(i * loop.period / 120)
      const h = visit.atStation ? 22 : 8
      ctx.fillStyle = colors[visit.index]
      ctx.fillRect(-178 + i * 3, 160 - h / 2, 2.3, h)
    }
    const tick = 360 * ((time % loop.period + loop.period) % loop.period) / loop.period - 178
    stroke(ctx, [[tick, 141], [tick, 179]], 4, 'white')
    demo.stats({ [atStation ? 'At' : 'Next']: atStation ? loop.at(time).id : next, Lap: loop.period + ' s' })
  })
}

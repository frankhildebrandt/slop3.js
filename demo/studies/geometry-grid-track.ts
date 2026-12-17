import { route } from '../../examples/geometry-grid-track.js'
import type { DemoContext } from '../context.js'
import type { Point } from '../drawing.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { atlas, rail, waypoint } from './atlas.js'
import { haze, paint } from './paint.js'
import { plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const radiusInput = demo.slider('Curve radius', .1, 2.5, 1.6, .05)
  const progressInput = demo.slider('Travel', 0, 1, .65, .01)
  still(demo, [radiusInput, progressInput], (ctx, radius, progress) => {
    fitDiagram(ctx)
    const { points, car } = route(radius, progress)
    const at = ([x, z]: readonly number[]): Point => [(x - 6) * 37, (z - 2) * 51]
    const path = points.map(at)
    atlas(ctx)
    rail(ctx, path)
    for (const p of [path[0], path.at(-1)!]) waypoint(ctx, p, '#ffd07d')
    const index = Math.round(progress * (path.length - 1))
    const [a, b] = path[Math.max(0, index - 1)], [u, v] = path[Math.min(path.length - 1, index + 1)]
    ctx.translate(...at(car))
    ctx.rotate(Math.atan2(v - b, u - a))
    paint(ctx, [[17, -8], [59, -21], [59, 21], [17, 8]], '#ffe8a432')
    haze(ctx, [23, 0], 38, '#ffbb5c91')
    plate(ctx, -28, -15, 56, 30, '#101e2c', 8)
    plate(ctx, -26, -13, 52, 26, '#ffcd70', 8)
    plate(ctx, -23, -10, 41, 20, '#a74528', 4)
    plate(ctx, -17, -8, 24, 16, '#eb7841', 4)
    for (let x = -14; x < 5; x += 4) plate(ctx, x, -6, 2, 12, '#a03f26')
    plate(ctx, 10, -10, 7, 20, '#1b4357', 2)
    for (const y of [-8, 4]) plate(ctx, 22, y, 5, 4, '#fff8d4')
    demo.stats({ X: car[0].toFixed(2), Z: car[1].toFixed(2) })
  })
}

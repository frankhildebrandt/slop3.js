import { daylight } from '../../examples/three-shadow-map.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { haze, oval, paint, wash } from './paint.js'
import { hillside } from './alpine.js'
import { plate } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const radiusInput = demo.slider('Shadow radius', 3, 28, 12)
  const angleInput = demo.slider('Elevation', 8, 82, 48)
  still(demo, [radiusInput, angleInput], (ctx, radius, angle) => {
    fitDiagram(ctx)
    const map = daylight(radius, angle * Math.PI / 180)
    const { sun } = map
    const x = sun.position.x - sun.target.position.x
    const y = sun.position.y - sun.target.position.y
    const u = Math.atan2(y, x)
    const r = sun.shadow.camera.right * 3.2
    const center: Point = [-52, 54]
    const origin: Point = [center[0] + 174 * Math.cos(u), center[1] - 174 * Math.sin(u)]
    ctx.fillStyle = wash(ctx, -250, 99, '#112751', '#584c78', '#d6715c', '#ffcf7e')
    ctx.fillRect(-2400, -1800, 4800, 3600)
    haze(ctx, origin, 155, '#ffbe50ce')
    oval(ctx, origin, 21, 21, '#ffffc9')
    hillside(ctx, [[-320, -3], [-207, 48], [-151, 34], [-49, 61], [120, 65], [307, 7]], '#763d51')
    hillside(ctx, [[-240, 56], [-135, 72], [-71, 66], [87, 87], [268, 43]], '#442b47')
    ctx.fillStyle = wash(ctx, 94, 210, '#ffc57c', '#ac5545', '#352238')
    ctx.fillRect(-2400, 94, 4800, 1800)
    const beam = (p: Point, k: number): Point => [p[0] + k * Math.sin(u) * r, p[1] + k * Math.cos(u) * r]
    paint(ctx, [beam(origin, -1), beam(origin, 1), beam(center, 1), beam(center, -1)], '#ffe19832')
    for (const sign of [-1, 0, 1]) {
      stroke(ctx, [beam(origin, sign), beam(center, sign)], 2, gem[4])
    }
    const tip = -63 - 70 / Math.tan(u)
    paint(ctx, [[-40, 94], [-64, 94], [tip, 115], [tip + 29, 115]], '#361e3ea8')
    plate(ctx, -64, 24, 24, 70, '#331e34', 1)
    plate(ctx, -49, 24, 9, 70, '#df7954', 1)
    for (const y of [26, 34, 84]) plate(ctx, -69, y, 34, 5, '#904144', 1)
    oval(ctx, origin, 6, 6, '#fffde7')
    demo.stats({ Radius: radius, 'Texel size': (2 * radius / sun.shadow.mapSize.x).toFixed(3) })
    map.releaseMap()
  })
}

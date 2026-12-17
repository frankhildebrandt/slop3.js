import { daylight } from '../../examples/three-shadow-map.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { grid, plate } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const radiusInput = demo.slider('Shadow radius', 3, 28, 12)
  const angleInput = demo.slider('Elevation', 8, 82, 48)
  still(demo, [radiusInput, angleInput], (ctx, radius, angle) => {
    fitDiagram(ctx)
    grid(ctx)
    const map = daylight(radius, angle * Math.PI / 180)
    const { sun } = map
    const x = sun.position.x - sun.target.position.x
    const y = sun.position.y - sun.target.position.y
    const u = Math.atan2(y, x)
    const r = sun.shadow.camera.right * 3.6
    const center: Point = [-52, 48]
    const origin: Point = [center[0] + 202 * Math.cos(u), center[1] - 174 * Math.sin(u)]
    for (const sign of [-1, 0, 1]) {
      const offset: Point = [sign * Math.sin(u) * r, sign * Math.cos(u) * r]
      stroke(ctx, [[origin[0] + offset[0], origin[1] + offset[1]], [center[0] + offset[0], center[1] + offset[1]]], 2, gem[4])
    }
    stroke(ctx, [[-246, 93], [243, 93]], 4, gem[2])
    plate(ctx, -63, 24, 22, 68, gem[3])
    stroke(ctx, [[-62, 90], [Math.max(-233, -62 - 65 / Math.tan(u)), 90]], 7, gem[5])
    glow(ctx, origin, 44, gem[4])
    demo.stats({ Radius: radius, 'Texel size': (2 * radius / sun.shadow.mapSize.x).toFixed(3) })
    map.releaseMap()
  })
}

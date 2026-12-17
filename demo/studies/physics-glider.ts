import { glide } from '../../examples/physics-glider.js'
import type { DemoContext } from '../context.js'
import type { Point } from '../drawing.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { alpine, trail } from './alpine.js'
import { oval, paint, wash, type Pen } from './paint.js'

function sailplane(ctx: Pen, bank: number) {
  ctx.save()
  ctx.scale(1, Math.cos(bank * .87))
  const enamel = wash(ctx, -8, 8, '#fff6db', '#fffdf4', '#91b5cc', '#335177')
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.scale(1, side)
    const wing: Point[] = [[18, 0], [9, 54], [-1, 87], [-10, 93], [-10, 77], [-8, 0]]
    paint(ctx, wing, side * bank < -.3 ? '#adbec9' : '#f8ead7')
    stroke(ctx, [...wing, wing[0]], 1.8, '#243758')
    paint(ctx, [[18, 0], [9, 54], [-1, 87], [-6, 90], [4, 53], [7, 0]], '#fff9dc')
    paint(ctx, [[-7, 9], [-2, 34], [-6, 78], [-10, 81]], '#7990ad')
    stroke(ctx, [[-3, 10], [-4, 41], [-8, 78]], 1, '#274363')
    paint(ctx, [[-10, 68], [5, 68], [0, 85], [-10, 92]], '#ef482e')
    paint(ctx, [[-10, 57], [8, 57], [7, 61], [-10, 61]], '#ef482e')
    paint(ctx, [[-44, 0], [-57, 27], [-68, 29], [-66, 0]], '#162a50')
    paint(ctx, [[-45, 0], [-57, 25], [-66, 27], [-65, 0]], '#ff7542')
    paint(ctx, [[-53, 3], [-57, 16], [-64, 18], [-64, 0]], '#fcddae')
    ctx.restore()
  }
  ctx.restore()
  paint(ctx, [[-67, -3], [7, -9], [10, 9], [-67, 3]], '#192945')
  paint(ctx, [[-66, -2.5], [7, -8], [7, 8], [-65, 2.5]], enamel)
  oval(ctx, [15, 0], 32, 10, '#22355c')
  oval(ctx, [15, 0], 31, 9, enamel)
  oval(ctx, [22, -1], 16, 7, wash(ctx, -8, 5, '#ffc781', '#497888', '#16254a'))
  oval(ctx, [27, -4], 6, 1.5, '#fffde3')
  stroke(ctx, [[-61, 0], [-24, 0]], 2, '#c93024')
  marker(ctx, [45, 0], 3, '#ff5225')
}

export default function preview(demo: DemoContext) {
  const turnInput = demo.slider('Turn', -1, 1, .6, .05)
  const pitchInput = demo.slider('Pitch', -.7, .45, -.08, .01)
  still(demo, [turnInput, pitchInput], (ctx, turn, pitch) => {
    fitDiagram(ctx)
    const points = glide(pitch, turn)
    const track: Point[] = points.map(([x, y, z]) => [-224 - z * 7.24, -45 + x * 3.18 + (30 - y) * 4.1])
    alpine(ctx)
    trail(ctx, track, '#dcfffc')
    for (let i = 0; i < track.length - 9; i += 10) {
      marker(ctx, track[i], 6, '#153959')
      marker(ctx, track[i], 3.9, '#7bffe5')
    }
    const [x, y] = track.at(-1)!, [a, b] = track.at(-2)!
    ctx.translate(x, y)
    ctx.rotate(Math.atan2(y - b, x - a))
    sailplane(ctx, turn)
    demo.stats({ Altitude: points.at(-1)![1].toFixed(1), Seconds: 3 })
  })
}

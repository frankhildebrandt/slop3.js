import { lookout } from '../../examples/animation-venetian-blind.js'
import type { DemoContext } from '../context.js'
import { oval, paint, wash, type Pen } from './paint.js'
import { plate } from './scales.js'
import { timeline } from './timeline.js'

function harbour(ctx: Pen) {
  plate(ctx, -242, -153, 484, 306, wash(ctx, -153, 71, '#533990', '#f49578', '#ffd279'))
  ctx.clip()
  oval(ctx, [92, 0], 38, 38, '#fff3be')
  plate(ctx, -242, 25, 484, 133, wash(ctx, 25, 156, '#428daf', '#14395b'), 0)
  for (let i = 0; i < 13; i++) {
    const w = 34 + Math.sin(i * 5) * 23
    plate(ctx, 92 - w / 2, 30 + 6 * i, w, 3, '#ffdda6a6')
  }
  paint(ctx, [[-252, 5], [-162, -41], [-101, 3], [-57, -22], [15, 15], [65, 24], [-246, 40]], '#384776')
  paint(ctx, [[-259, 94], [-92, 49], [-15, 81], [-7, 94], [-253, 120]], '#182643')
  paint(ctx, [[-112, 62], [-103, -10], [-82, -10], [-73, 62]], '#f6ded3')
  plate(ctx, -111, 14, 37, 17, '#fc634f', 1)
  plate(ctx, -105, -34, 25, 24, '#ffe283', 2)
  plate(ctx, -115, -14, 45, 7, '#13253e', 2)
  paint(ctx, [[-114, -33], [-93, -50], [-71, -33]], '#1a2647')
}

export default function preview(demo: DemoContext) {
  const tilt = demo.slider('Tilt (°)', -85, 85, 33, 1)
  timeline(demo, 6, 1.83, (ctx, time) => {
    const { rail, rows } = lookout(time * 5, tilt() * Math.PI / 180)
    plate(ctx, -266, -178, 532, 356, '#14243a', 24)
    plate(ctx, -259, -171, 518, 342, wash(ctx, -170, 170, '#adb8c8', '#51637e'), 20)
    harbour(ctx)
    ctx.translate(0, -122)
    for (const x of [-192, 192]) plate(ctx, x - 1, -22, 2, rail + 22, '#242933')
    for (const { drop, angle } of rows) {
      const h = Math.abs(Math.sin(angle)) * 21 + 2
      const top = angle > 0 ? '#99b9c9' : '#ecd8ae'
      plate(ctx, -242, drop - h / 2, 484, h, wash(ctx, drop - h / 2, drop + h / 2, top, '#263d57'), 1)
    }
    plate(ctx, -244, -32, 488, 20, '#304766')
    plate(ctx, -244, rail - 1, 488, 10, '#293b50')
    demo.stats({ Slats: rows.length, 'Rail drop': Math.round(rail) })
  })
}

import { hashAt } from 'slop3.js/terrain/noise'
import { stroke } from '../core/route-drawing.js'
import { dawn, hillside } from './alpine.js'
import { haze, oval, wash, type Pen } from './paint.js'

export function coast(ctx: Pen) {
  dawn(ctx, true)
  hillside(ctx, [[-330, -36], [-222, -48], [-197, -33], [-87, -19], [6, -20],
    [83, -51], [112, -46], [144, -65], [202, -52], [307, -25]], '#715372')
  ctx.fillStyle = wash(ctx, -24, 66, '#c6898c', '#55889c', '#3ab7b2')
  ctx.fillRect(-2400, -24, 4800, 390)
  haze(ctx, [-126, -57], 172, '#ffad6275')
  for (let i = 0; i < 156; i++) {
    const t = hashAt(i, 0, 3, 5)
    const sun = i % 3 === 0
    const x = (hashAt(i, 2, 3, 9) - .5) * (sun ? 40 + t * 57 : 840) - (sun ? 126 : 0)
    oval(ctx, [x, t * 70 - 24], 4 + hashAt(i, 0, 7, 6) * 34, .7 + t, sun ? '#ffe4a0b0' : '#b5e5e357')
  }
  const bank = Array.from({ length: 49 }, (_, i) => [i * 24 - 576, 42 + Math.sin(i * .6) * 4] as const)
  hillside(ctx, bank, wash(ctx, 42, 66, '#bb8067', '#ffe4a3'))
  stroke(ctx, bank, 4, '#fff3d4')
  ctx.fillStyle = wash(ctx, 62, 184, '#784d41', '#442f3b', '#17152a')
  ctx.fillRect(-2400, 62, 4800, 1800)
  for (let i = 0; i < 126; i++) {
    const x = 750 * (hashAt(i, 1, 0, 5) - .5), y = 68 + 130 * hashAt(i, 2, 0, 9)
    oval(ctx, [x, y], i % 6 + 2, 1 + i % 3, '#ec926b2e')
  }
}

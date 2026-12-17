import { marker, stroke } from '../core/route-drawing.js'
import { haze, oval, type Pen } from './paint.js'
import { plate } from './scales.js'

/** A telescoping inspection robot. Its feet and helmet mark the exact vertical limits of the body. */
export function robot(ctx: Pen, x: number, ground: number, height: number, blocked: boolean) {
  const top = ground - height, ink = blocked ? '#ff5960' : '#50fff3'
  oval(ctx, [x, ground], 30, 5, '#02081991')
  plate(ctx, x - 25, ground - 17, 50, 17, '#061328', 7)
  for (const d of [-1, 1]) {
    const leg = x + d * 13
    plate(ctx, leg - 6, top + 36, 12, height - 39, '#1a3148')
    plate(ctx, leg - 3, top + 36, 4, height - 45, '#a0b7bc')
    marker(ctx, [leg, ground - 8], 7, '#7896a3')
    marker(ctx, [leg, ground - 8], 4, '#243449')
    marker(ctx, [leg, ground - 8], 1.9, '#ffb14d')
  }
  plate(ctx, x - 16, top + 28, 32, 18, '#e4883e', 4)
  plate(ctx, x - 12, top + 28, 24, 13, '#94492a', 2)
  for (let u = -7; u <= 7; u += 7) plate(ctx, x + u - 1.5, top + 35, 3, 4, ink)
  plate(ctx, x - 26, top + 1, 52, 33, '#0a1a31', 12)
  plate(ctx, x - 24, top, 48, 31, '#d4e5e3', 11)
  plate(ctx, x - 21, top + 2, 39, 6, '#fff9df')
  plate(ctx, x - 17, top + 6, 40, 22, '#183340', 9)
  plate(ctx, x - 15, top + 8, 36, 17, '#081326', 7)
  for (const u of [x - 5, x + 10]) {
    haze(ctx, [u, top + 16], 12, ink + '99')
    stroke(ctx, [[u, top + 13], [u, top + 20]], 4, ink)
  }
  plate(ctx, x - 27, top + 10, 7, 14, '#f59246', 3)
}

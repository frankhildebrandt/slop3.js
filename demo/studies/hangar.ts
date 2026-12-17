import type { Point } from '../drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { ring } from '../core/light-drawing.js'
import { haze, paint, wash, type Pen } from './paint.js'
import { plate } from './scales.js'

/** Side view of the test room. Keep the lights and machinery behind the collision shapes. */
export function hangar(ctx: Pen) {
  ctx.fillStyle = wash(ctx, -222, 186, '#091226', '#16425a', '#061125')
  ctx.fillRect(-2400, -1800, 4800, 3600)
  haze(ctx, [54, -148], 222, '#4189a75c')
  ctx.save()
  ctx.translate(37, -28)
  ring(ctx, [0, 0], 102, '#05193285', 14)
  ring(ctx, [0, 0], 94, '#669fb651', 3)
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6)
    paint(ctx, [[10, 0], [72, -52], [90, -11], [10, 9]], '#05172d6d')
  }
  marker(ctx, [0, 0], 23, '#113348')
  marker(ctx, [0, 0], 15, '#1b485c')
  ctx.restore()
  for (const x of [-332, -233, -157, 162, 239, 331]) {
    plate(ctx, x - 12, -804, 24, 1320, '#0816299e')
    plate(ctx, x - 6, -799, 8, 1310, '#173247')
    plate(ctx, x, -798, 2, 1309, '#578a9d57')
    for (let y = -204; y < 190; y += 86) {
      plate(ctx, x - 11, y, 22, 16, '#081c35', 2)
      plate(ctx, x - 6, y + 3, 12, 3, '#4f899d', 1)
    }
  }
  for (let y = -113; y < 160; y += 64) stroke(ctx, [[-730, y], [730, y]], 1, '#7bc6dc2b')
  for (const x of [-198, 0, 198]) {
    plate(ctx, x - 48, -182, 96, 17, '#08162a')
    plate(ctx, x - 34, -176, 68, 5, '#abdbdd')
    haze(ctx, [x, -174], 86, '#78edff3b')
    paint(ctx, [[x - 34, -171], [x + 34, -171], [x + 146, 98], [x - 182, 98]],
      wash(ctx, -171, 90, '#7ce9ff19', '#7ce9ff00'))
  }
}

/** Align the lit lip with the measured contact height. */
export function platform(ctx: Pen, x: number, y: number, width: number, height = 720) {
  const count = Math.max(1, Math.round(width / 84)), w = width / count
  ctx.fillStyle = '#091829'
  ctx.fillRect(x, y, width, height)
  for (let i = 0; i < count; i++) {
    const u = x + w * i
    ctx.fillStyle = wash(ctx, y + 12, y + 138, '#415770', '#172b43', '#081024')
    ctx.fillRect(u + 1, y + 7, w - 2, height - 8)
    for (let j = 0; j < 3; j++) plate(ctx, u + w * .26, y + 22 + j * 6, w * .48, 3, '#101f34', 1)
    for (const p of [u + 8, u + w - 8]) {
      marker(ctx, [p, y + 21], 3, '#12233c')
      marker(ctx, [p, y + 20], 1.5, '#8194a1')
    }
    if (height > 90) {
      paint(ctx, [[u + 6, y + 46], [u + 16, y + 57], [u + w - 16, y + 57],
        [u + w - 6, y + 46], [u + w - 6, y + 128], [u + 6, y + 128]], '#06193482')
    }
  }
  ctx.fillStyle = wash(ctx, y, y + 12, '#a9dbda', '#526d82', '#162634')
  ctx.fillRect(x, y, width, 12)
  for (let i = x + 3; i < x + width - 11; i += 16) {
    paint(ctx, [[i, y + 11], [i + 5, y + 4], [i + 12, y + 4], [i + 7, y + 11]], '#ffc05c')
  }
}

/** A cargo container viewed along its local Y axis. */
export function freight(ctx: Pen, [x, y]: Point, w: number, h: number) {
  const u = x - w / 2, v = y - h / 2
  plate(ctx, u + 2, v + 5, w, h, '#0411249e', 2)
  plate(ctx, u, v, w, h, '#f4aa63', 3)
  plate(ctx, u + 3, v + 3, w - 6, h - 6, '#953d2b', 2)
  for (let j = v + 7; j < v + h - 5; j += 9) {
    plate(ctx, u + 6, j, w - 12, 4, '#df7845', 1)
    plate(ctx, u + 6, j, w - 12, 1, '#ffb65c', 1)
  }
  for (const a of [-1, 1]) {
    plate(ctx, x + a * w * .34 - 2, v, 4, h, '#522728', 1)
    for (const b of [-1, 1]) marker(ctx, [x + a * (w / 2 - 4), y + b * (h / 2 - 4)], 2.2, '#fff0bd')
  }
}

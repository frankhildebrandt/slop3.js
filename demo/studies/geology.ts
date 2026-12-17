import { hashAt, noise } from 'slop3.js/terrain/noise'
import type { Point } from '../drawing.js'
import { stroke } from '../core/route-drawing.js'
import { hillside } from './alpine.js'
import { haze, oval, paint, wash, type Pen } from './paint.js'

/** Clip successive strata to the measured profile so neither sand nor rock changes its outline. */
export function bedrock(ctx: Pen, rim: Point[]) {
  ctx.save()
  hillside(ctx, rim, wash(ctx, -68, 210, '#ffc281', '#8e4950', '#483557', '#142441'))
  ctx.clip()
  const { a, e } = ctx.getTransform(), width = Math.ceil(e / a) + 10
  for (let layer = -12; layer <= 22; layer++) {
    const row: Point[] = []
    for (let x = -width; x <= width + 6; x += 6) {
      const y = layer * 11 + 12 * noise(x / 127, 0, 7) + 25 * Math.sin(x * .016 + layer * .036)
      row.push([x, y + noise(x * .082, layer, 3) * 4])
    }
    const ink = ['#ffc47523', '#240c3056', '#ffd68824', '#da74713a', '#19173824']
    stroke(ctx, row, 2 + hashAt(layer, 2, 0, 4) * 10, ink[(layer + 12) % ink.length])
  }
  for (let i = 0; i < 1600; i++) {
    const x = width * (2 * hashAt(i, 0, 0, 5) - 1), y = hashAt(i, 1, 0, 4) * 400 - 200
    ctx.fillStyle = i % 3 ? '#ffebc035' : '#1a102f55'
    ctx.fillRect(x, y, 1 + i % 5, 1.15)
  }
  stroke(ctx, rim, 24, '#29152758')
  stroke(ctx, rim, 12, '#ffc57989')
  ctx.restore()
}

export function sea(ctx: Pen, top: number, bottom: number) {
  const { e, a } = ctx.getTransform(), width = Math.ceil(e / a) + 5
  ctx.fillStyle = wash(ctx, top, bottom, '#42d8d1', '#147e9d', '#14395e', '#09132b')
  ctx.fillRect(-width, top, width * 2, 1400)
  haze(ctx, [-126, top], 121, '#ffffbe70')
  for (let i = 0; i < 45; i++) {
    const x = (2 * hashAt(i, 0, 1, 2) - 1) * width, w = 5 + i % 12
    paint(ctx, [[x, top], [x + w, top], [x + 98, bottom], [x + 66, bottom]],
      wash(ctx, top, bottom, '#e1ffed15', '#6ee6ff00'))
  }
  for (let i = 0; i < 210; i++) {
    const d = hashAt(i, 1, 1, 27), x = (2 * hashAt(i, 0, 1, 75) - 1) * width
    oval(ctx, [x, top + d * d * (bottom - top)], 1 + (1 - d) ** 4 * (i % 23), .95, '#e6fff950')
  }
  stroke(ctx, [[-width, top], [width, top]], 3, '#adfff8')
}

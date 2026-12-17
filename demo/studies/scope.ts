import { glow, ring } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import type { Point } from '../drawing.js'
import { atlas } from './atlas.js'
import { label } from './blocks.js'
import { haze, type Pen } from './paint.js'
import { plate } from './scales.js'

/** Keep the map fixed so a change of heading or pointer gain has a stable reference. */
export function scope(ctx: Pen, center: Point, radius: number) {
  atlas(ctx, 1.4)
  ctx.fillStyle = '#010d21a6'
  ctx.fillRect(-2400, -1800, 4800, 3600)
  haze(ctx, center, radius * 1.6, '#1481a891')
  marker(ctx, center, radius, '#04163058')
  for (let i = 1; i <= 4; i++) ring(ctx, center, radius * i / 4, '#a3f4ff58', 1.6)
  ring(ctx, center, radius + 16, '#6dcee591', 1.5)
  ctx.save()
  ctx.translate(...center)
  for (let i = 0; i < 72; i++) {
    const major = i % 6 === 0
    stroke(ctx, [[0, -radius - 3], [0, -radius - (major ? 15 : 8)]], major ? 3 : 1.5,
      major ? '#bef4ff' : '#9cdfff99')
    if (i % 18 === 0) stroke(ctx, [[0, -radius], [0, -8]], 1.6, '#7ce5ff93')
    ctx.rotate(Math.PI / 36)
  }
  ctx.restore()
}

export function reticle(ctx: Pen, point: Point, radius: number, hint: string) {
  scope(ctx, [0, -13], 128)
  ctx.save()
  ctx.translate(point[0], point[1] - 13)
  ring(ctx, [0, 0], radius, '#04122cc7', 7)
  ring(ctx, [0, 0], radius, '#79ffdc', 3)
  for (let i = 0; i < 4; i++) {
    stroke(ctx, [[0, 10], [0, radius + 13]], 5, '#03152a')
    stroke(ctx, [[0, 10], [0, radius + 13]], 2.5, '#c6fff5')
    ctx.rotate(Math.PI / 2)
  }
  glow(ctx, [0, 0], 18, '#61ffda')
  ctx.restore()
  ctx.font = '600 21px ui-monospace, monospace'
  const width = ctx.measureText(hint).width + 34
  plate(ctx, -width / 2, 153, width, 37, '#031028e6', 12)
  label(ctx, [0, 172], hint, '#e3f7ff', 21)
}

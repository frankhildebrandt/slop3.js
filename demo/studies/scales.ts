import type { Point } from '../drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { glow } from '../core/light-drawing.js'
import { gem, label } from './blocks.js'
import { wash, type Ink } from './paint.js'

type Pen = CanvasRenderingContext2D

export function plate(ctx: Pen, x: number, y: number, width: number, height: number, ink: Ink, radius = 6) {
  ctx.fillStyle = ink
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, radius)
  ctx.fill()
}

/** Draw the samples in their original order, optionally marking a playhead. */
export function trace(ctx: Pen, points: Point[], ink: string, head = -1) {
  if (!points.length) return
  stroke(ctx, points, 13, ink + '1c')
  stroke(ctx, points, 3.5, ink)
  if (points.length <= 25) for (const point of points) marker(ctx, point, 4, '#eeffff')
  if (points[head]) glow(ctx, points[head], 34, ink)
}

export function samples(values: ArrayLike<number>, base = 0, gain = 1, width = 484): Point[] {
  return Array.from(values, (v, i) => [width * (i / Math.max(1, values.length - 1) - .5), base - v * gain])
}

export function grid(ctx: Pen, columns = 12, rows = 6) {
  ctx.lineWidth = 1
  ctx.strokeStyle = '#7aa8ef26'
  ctx.beginPath()
  for (let i = 0; i <= rows; i++) {
    const y = 276 * (i / rows - .5)
    ctx.moveTo(-242, y)
    ctx.lineTo(242, y)
  }
  for (let i = 0; i <= columns; i++) {
    const x = 484 * (i / columns - .5)
    ctx.moveTo(x, -138)
    ctx.lineTo(x, 138)
  }
  ctx.stroke()
}

export function bars(ctx: Pen, values: number[], maximum: number, colors = [gem[1], gem[6], gem[2], gem[5]]) {
  const pitch = 480 / values.length
  const w = Math.min(60, pitch * .78)
  values.forEach((v, i) => {
    const x = -240 + (i + .5) * pitch
    const h = Math.min(228, v / maximum * 228)
    plate(ctx, x - w / 2, -110, w, 228, '#5d9aff26')
    if (h > 0) {
      const color = colors[i % colors.length]
      plate(ctx, x - w / 2, 118 - h, w, h, wash(ctx, 118 - h, 118, color, color + '88'))
    }
    if (values.length < 10) label(ctx, [x, 97 - h], String(+v.toFixed(2)))
  })
}

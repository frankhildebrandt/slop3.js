import { drawing, type Point } from '../drawing.js'
import { wash } from '../studies/paint.js'
import { studio } from '../studio.js'

export const ink = '#081628', ice = '#70e8ff', amber = '#ffb556', cream = '#fff6db'
type Pen = CanvasRenderingContext2D

export function board(canvas: HTMLCanvasElement) {
  const ctx = drawing(canvas, 600, 400)
  studio(ctx)
  ctx.lineCap = 'round'
  ctx.fillStyle = '#b5e7ff36'
  for (let x = -500; x <= 500; x += 24) {
    for (let y = -300; y <= 300; y += 24) ctx.fillRect(x, y, 1.8, 1.8)
  }
  return ctx
}

export function disc(ctx: Pen, x: number, y: number, r: number, color: string) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, 2 * Math.PI)
  ctx.fillStyle = color
  ctx.fill()
}

export function link(ctx: Pen, x: number, y: number, u: number, v: number, color: string, width = 2) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(u, v)
  ctx.stroke()
}

export function rivet(ctx: Pen, x: number, y: number, r: number, color = amber) {
  disc(ctx, x, y, r + 3, ink)
  disc(ctx, x, y, r, color)
  disc(ctx, x, y, r * .58, ink)
  disc(ctx, x, y, r * .24, cream)
}

/** A telescoping link between the actual joint centers. */
export function strut(ctx: Pen, a: Point, b: Point, color: string, width = 32) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1])
  ctx.save()
  ctx.translate(...a)
  ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]))
  const r = width / 2
  link(ctx, 0, 0, d, 0, ink, width + 5)
  ctx.fillStyle = wash(ctx, -r, r, '#eef9f4', color, color, '#0f3148')
  ctx.fillRect(0, -r, d, width)
  link(ctx, .18 * d, 0, .85 * d, 0, '#142438', r * .8)
  link(ctx, .2 * d, -1, .77 * d, -1, '#c6e4ec', r * .24)
  ctx.fillStyle = wash(ctx, -r, r, '#afcbd5', '#1d3d4d', '#132939')
  for (const u of [.31, .37, .82]) ctx.fillRect(u * d, -r, width * .115, width)
  ctx.restore()
}

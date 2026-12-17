import type { Point } from '../drawing.js'
import { marker } from './route-drawing.js'

type Context = CanvasRenderingContext2D

/** Fit a 560 × 360 diagram and leave a small border for glows and labels. */
export function fitDiagram(ctx: Context) {
  ctx.scale(1.075, 1.075)
}

export function glow(ctx: Context, point: Point, radius: number, color: string) {
  const [x, y] = point
  const halo = ctx.createRadialGradient(x, y, 0, x, y, radius)
  halo.addColorStop(0, color)
  halo.addColorStop(.24, color + '80')
  halo.addColorStop(1, color + '00')
  ctx.fillStyle = halo
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  marker(ctx, point, Math.max(2, Math.min(6, radius * .14)), '#fffde5')
}

export function ring(ctx: Context, [x, y]: Point, radius: number, color: string, width = 2) {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, 2 * Math.PI)
  ctx.lineWidth = width
  ctx.strokeStyle = color
  ctx.stroke()
}

export function tile(ctx: Context, [x, y]: Point, size: number, color: string) {
  ctx.beginPath()
  ctx.roundRect(x - size / 2, y - size / 2, size, size, 3)
  ctx.fillStyle = color
  ctx.fill()
}

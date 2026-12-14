import { path, type Point } from '../drawing.js'

export function stroke(ctx: CanvasRenderingContext2D, points: Point[], width: number, color: string) {
  path(ctx, points)
  ctx.lineCap = 'round'
  ctx.lineWidth = width
  ctx.strokeStyle = color
  ctx.stroke()
}

export function marker(ctx: CanvasRenderingContext2D, [x, y]: Point, size: number, color: string) {
  ctx.beginPath()
  ctx.arc(x, y, size, 0, 2 * Math.PI)
  ctx.fillStyle = color
  ctx.fill()
}

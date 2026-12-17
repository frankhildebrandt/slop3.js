import { path, type Point } from '../drawing.js'

export type Pen = CanvasRenderingContext2D
export type Ink = string | CanvasGradient

export function wash(ctx: Pen, y: number, bottom: number, ...colors: string[]) {
  const gradient = ctx.createLinearGradient(0, y, 0, bottom)
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color))
  return gradient
}

export function paint(ctx: Pen, points: Point[], ink: Ink) {
  path(ctx, points)
  ctx.fillStyle = ink
  ctx.fill()
}

export function oval(ctx: Pen, [x, y]: Point, rx: number, ry: number, ink: Ink) {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  ctx.fillStyle = ink
  ctx.fill()
}

export function haze(ctx: Pen, [x, y]: Point, radius: number, color: string) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius)
  glow.addColorStop(0, color)
  glow.addColorStop(1, color.slice(0, 7) + '00')
  oval(ctx, [x, y], radius, radius, glow)
}

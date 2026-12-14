import { drawing } from '../drawing.js'

export const ink = '#081628', ice = '#70e8ff', amber = '#ffb556', cream = '#fff6db'
type Pen = CanvasRenderingContext2D

export function board(canvas: HTMLCanvasElement) {
  const ctx = drawing(canvas, 600, 400)
  const bg = ctx.createRadialGradient(-95, -80, 8, 0, 0, 445)
  bg.addColorStop(0, '#214866')
  bg.addColorStop(1, '#07142b')
  ctx.fillStyle = bg
  ctx.fillRect(-1400, -1000, 2800, 2000)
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

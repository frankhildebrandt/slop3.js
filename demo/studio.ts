import type { Point } from './drawing.js'

type Pen = CanvasRenderingContext2D

/** A cool overhead softbox and a warm bounce below the horizon. */
export function studio(ctx: Pen) {
  const bg = ctx.createRadialGradient(-74, -114, 18, 12, 0, 438)
  bg.addColorStop(0, '#214967')
  bg.addColorStop(.48, '#132944')
  bg.addColorStop(1, '#04091b')
  ctx.fillStyle = bg
  ctx.fillRect(-2400, -1800, 4800, 3600)
  const light = ctx.createLinearGradient(0, 25, 0, 204)
  light.addColorStop(0, '#70445900')
  light.addColorStop(.68, '#bb716b19')
  light.addColorStop(1, '#060c2432')
  ctx.fillStyle = light
  ctx.fillRect(-2400, 24, 4800, 1800)
}

/** The contact shadow follows the projected span, even on an asymmetric mesh. */
export function contact(ctx: Pen, pixels: Point[]) {
  if (!pixels.length) return
  let left = Infinity, right = -Infinity, bottom = -Infinity
  for (const [x, y] of pixels) {
    left = Math.min(left, x)
    right = Math.max(right, x)
    bottom = Math.max(bottom, y)
  }
  ctx.save()
  ctx.translate(.5 * (left + right), bottom + 6)
  ctx.scale(Math.max(1, (right - left) * .68), 17)
  const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
  shade.addColorStop(0, '#000416b3')
  shade.addColorStop(1, '#00041600')
  ctx.fillStyle = shade
  ctx.fillRect(-1, -1, 2, 2)
  ctx.restore()
}

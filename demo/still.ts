import type { DemoContext } from './context.js'
import { drawing } from './drawing.js'

/** Keep a centered study below the stats overlay when the canvas is short. */
export function belowStats(ctx: CanvasRenderingContext2D) {
  const { clientHeight: h, clientWidth: w } = ctx.canvas
  const ratio = Math.min(w / 640, h / 420)
  if (!ratio) return
  const scale = Math.min(1, Math.max(.72, (h - 64) / (420 * ratio)))
  ctx.translate(0, 210 * (1 - scale))
  ctx.scale(scale, scale)
}

/** Avoid rerasterizing unanimated previews until their inputs or display size change. */
export function still({ canvas, frame }: DemoContext, inputs: (() => number)[],
  draw: (ctx: CanvasRenderingContext2D, ...values: number[]) => void) {
  let previous = ''
  frame(() => {
    const values = inputs.map(read => read())
    const key = [canvas.width, canvas.height, ...values].join('/')
    if (key === previous) return
    previous = key
    const ctx = drawing(canvas, 640, 420)
    const bg = ctx.createRadialGradient(0, -80, 0, 0, 0, 445)
    bg.addColorStop(0, '#1b3157')
    bg.addColorStop(1, '#050d21')
    ctx.fillStyle = bg
    ctx.fillRect(-1200, -800, 2400, 1600)
    draw(ctx, ...values)
  })
}

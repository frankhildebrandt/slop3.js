import type { DemoContext } from './context.js'
import { drawing } from './drawing.js'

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

import type { DemoContext } from './context.js'
import { drawing } from './drawing.js'
import { studio } from './studio.js'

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
    studio(ctx)
    draw(ctx, ...values)
  }, 'on-demand')
}

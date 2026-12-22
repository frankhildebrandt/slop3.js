import type { DemoContext } from '../context.js'
import { drawing } from '../drawing.js'
import { studio } from '../studio.js'
import { fitDiagram } from '../core/light-drawing.js'
import { listen } from './listen.js'

/** Run on the preview clock, switching to the audio clock while an example is heard. */
export function timeline(demo: DemoContext, duration: number, offset: number,
  draw: (ctx: CanvasRenderingContext2D, seconds: number) => void, play?: (context: AudioContext) => void) {
  const seek = demo.slider('Offset (s)', 0, (Math.round(duration * 100) - 1) / 100, offset, .01)
  let clock: (() => number) | undefined
  if (play) listen(demo, duration * 1000, context => {
    const start = context.currentTime
    clock = () => context.currentTime - start
    play(context)
    return () => { clock = undefined }
  })
  demo.frame((_, elapsed) => {
    const ctx = drawing(demo.canvas, 640, 420)
    studio(ctx)
    fitDiagram(ctx)
    draw(ctx, (clock ? clock() : elapsed + seek()) % duration)
  })
}

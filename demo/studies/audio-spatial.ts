import { listen, note, sound } from './listen.js'
import { flyby } from '../../examples/audio-spatial.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow, ring } from '../core/light-drawing.js'
import { stroke, marker } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { plate } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const xInput = demo.slider('Horizontal', -12, 12, 4, 0.1)
  const depthInput = demo.slider('Depth', -10, 10, -3, 0.1)
  listen(demo, 1000, context => {
    const { pan, gain } = flyby(xInput(), depthInput())
    sound(context, note(380, .8), context.destination, pan, gain * .22)
  })
  still(demo, [xInput, depthInput], (ctx, x, depth) => {
    fitDiagram(ctx)
    const { gain, pan } = flyby(x, depth)
    for (let i = 1; i < 5; i++) ring(ctx, [0, 0], i * 36, gem[0], 2)
    const source: Point = [x * 12, depth * 12]
    stroke(ctx, [[0, 0], source], 2, gem[4])
    glow(ctx, source, 13 + gain * 42, gem[4])
    marker(ctx, [0, 0], 10, gem[1])
    for (const side of [-1, 1]) {
      const h = Math.sqrt((1 + pan * side) / 2) * 244 * gain
      plate(ctx, side * 199 - 18, -122, 36, 244, gem[0])
      if (h) plate(ctx, side * 199 - 18, 122 - h, 36, h, gem[1])
      label(ctx, [side * 199, 145], side < 0 ? 'L' : 'R')
    }
    demo.stats({ Gain: gain.toFixed(2), Pan: pan.toFixed(2) })
  })
}

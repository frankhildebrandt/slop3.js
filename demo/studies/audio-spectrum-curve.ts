import { afterglow, pluck } from '../../examples/audio-spectrum-curve.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { listen, sound } from './listen.js'
import { samples, trace } from './scales.js'

const echoes = [0, .08, .16, .24, .32]

export default function preview(demo: DemoContext) {
  const rootInput = demo.slider('Root (Hz)', 80, 700, 220)
  const timeInput = demo.slider('Position (s)', 0, .6, .1, .01)
  listen(demo, 1100, context => sound(context, pluck(rootInput())))
  still(demo, [rootInput, timeInput], (ctx, root, time) => {
    fitDiagram(ctx)
    for (const hz of [100, 200, 400, 800, 1600, 3200]) {
      const x = 484 * (Math.log2(hz / 45) / Math.log2(3800 / 45) - .5)
      stroke(ctx, [[x, -138], [x, 132]], 1, '#7aa8ef40')
      label(ctx, [x, 154], String(hz), undefined, 16)
    }
    const curves = afterglow(root, echoes.map(delay => time + delay))
    for (let i = curves.length - 1; i > 0; i--) stroke(ctx, samples(curves[i], 132, 250), 2, gem[2] + ['', 'b0', '80', '58', '38'][i])
    trace(ctx, samples(curves[0], 132, 250), gem[1])
    demo.stats({ Peak: Math.max(...curves[0]).toFixed(2), Points: curves[0].length })
  })
}

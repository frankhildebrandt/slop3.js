import { reveal } from '../../examples/simulation-typewriter.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke, marker } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const secondsInput = demo.slider('Elapsed (s)', 0, 5, 1.1, 0.05)
  const speedInput = demo.slider('Glyphs / s', 6, 32, 14)
  still(demo, [secondsInput, speedInput], (ctx, seconds, speed) => {
    fitDiagram(ctx)
    const text = reveal(seconds, speed)
    plate(ctx, -264, -92, 528, 184, '#05132b')
    for (let i = 0; i < 3; i++) marker(ctx, [-233 + i * 21, -64], 5, gem[4 - i])
    label(ctx, [0, 1], text + '▏', gem[1], 22)
    stroke(ctx, [[-234, 59], [234, 59]], 2, gem[0])
    demo.stats({ Characters: Array.from(text).length, Speed: speed })
  })
}

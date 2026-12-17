import { listen, note, sound } from './listen.js'
import { footsteps } from '../../examples/audio-footfalls.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { marker } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { grid, plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const distanceInput = demo.slider('Travel (m)', 1, 22, 10, 0.5)
  const fastInput = demo.slider('Running', 0, 1, 1)
  listen(demo, 2200, context => {
    footsteps(distanceInput(), Boolean(fastInput())).forEach((tick, i) => {
      sound(context, note(159 + i % 2 * 27, .12), context.destination, i % 2 ? .4 : -.4, .14, tick / 30)
    })
  })
  still(demo, [distanceInput, fastInput], (ctx, distance, fast) => {
    fitDiagram(ctx)
    const cues = footsteps(distance, Boolean(fast))
    grid(ctx, 10, 2)
    cues.forEach((tick, i) => {
      const x = tick * 8 - 247, y = i % 2 ? 55 : -55
      plate(ctx, x - 9, y - 16, 29, 32, i % 2 ? gem[2] : gem[1], 12)
      marker(ctx, [x - 17, y], 7, gem[4])
    })
    demo.stats({ Steps: cues.length, Stride: fast ? 'Run' : 'Walk' })
  })
}

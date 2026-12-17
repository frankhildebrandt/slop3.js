import { listen, note, sound } from './listen.js'
import { soundBus } from '../../examples/audio-mixer.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem, label } from './blocks.js'
import { grid, trace, samples } from './scales.js'

export default function preview(demo: DemoContext) {
  const levelInput = demo.slider('World bus', 0, 1, 0.6, 0.01)
  const pitchInput = demo.slider('World tone (Hz)', 150, 440, 247)
  listen(demo, 1350, context => {
    const mixer = soundBus(context, levelInput())
    sound(context, note(pitchInput(), 1), mixer.output('wind', true), 0, .28)
    sound(context, note(660), mixer.output('click', false), 0, .12, .48)
    return () => mixer.dispose()
  })
  still(demo, [levelInput, pitchInput], (ctx, level, pitch) => {
    fitDiagram(ctx)
    const base = samples(note(pitch, .5).subarray(0, 448), -56, 70 * level)
    const ui = samples(note(660).subarray(0, 448), 83, 43)
    grid(ctx)
    trace(ctx, base, gem[6])
    trace(ctx, ui, gem[5])
    label(ctx, [-186, -136], 'WORLD', gem[6])
    label(ctx, [-190, 145], 'MENU', gem[5])
    demo.stats({ World: level.toFixed(2), Menu: 1 })
  })
}

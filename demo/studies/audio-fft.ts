import { dyad } from '../../examples/audio-fft.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem, label } from './blocks.js'
import { listen, note, sound } from './listen.js'
import { plate, samples as points, trace } from './scales.js'

const shownBins = 80

export default function preview(demo: DemoContext) {
  const lowInput = demo.slider('Low note (Hz)', 100, 1500, 440, 5)
  const highInput = demo.slider('High note (Hz)', 1500, 3200, 2200, 5)
  listen(demo, 1000, context => {
    sound(context, note(lowInput(), .9), context.destination, 0, .1)
    sound(context, note(highInput(), .9), context.destination, 0, .06)
  })
  still(demo, [lowInput, highInput], (ctx, low, high) => {
    fitDiagram(ctx)
    const { samples, magnitudes, binHz } = dyad(low, high)
    label(ctx, [-212, -158], 'SAMPLES', gem[1], 16)
    trace(ctx, points(samples.subarray(0, 256), -88, 58), gem[1])
    label(ctx, [-194, 0], 'MAGNITUDES', gem[4], 16)
    const pitch = 484 / shownBins
    magnitudes.slice(0, shownBins).forEach((value, bin) => {
      const height = Math.max(1.5, value * 240)
      plate(ctx, bin * pitch - 242, 138 - height, pitch - 1.5, height, bin * binHz < 1500 ? gem[4] : gem[3], 2)
    })
    label(ctx, [-222, 158], '0 Hz', undefined, 16)
    label(ctx, [206, 158], Math.round(shownBins * binHz) + ' Hz', undefined, 16)
    demo.stats({ 'Bin width': binHz.toFixed(1) + ' Hz', Bins: magnitudes.length })
  })
}

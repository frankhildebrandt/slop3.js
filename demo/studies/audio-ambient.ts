import { forest } from '../../examples/audio-ambient.js'
import type { DemoContext } from '../context.js'
import { buffer, listen, sampleRate, waveform } from './listen.js'

export default function preview(demo: DemoContext) {
  const beat = demo.slider('Pulse rate', 1, 10, 4)
  const gain = demo.slider('Level', 0, 1, .52, .01)
  const leaf = (pulses: number) => Float32Array.from({ length: sampleRate }, (_, i) => {
    const t = i / sampleRate
    const phase = Math.PI * 2 * t
    return Math.sin(phase * 196 + Math.sin(phase * 3)) * Math.sin(phase * pulses / 2) ** 2
  })
  waveform(demo, [beat, gain], (pulses, level) => leaf(pulses).map(v => v * level), false)
  listen(demo, 2400, context => forest(context, buffer(context, leaf(beat())), gain() * .16))
}

import { whoosh } from '../../examples/audio-signal.js'
import type { DemoContext } from '../context.js'
import { waveform } from './listen.js'

export default function preview(demo: DemoContext) {
  const seed = demo.slider('Noise seed', 1, 200, 21)
  const cutoff = demo.slider('Low pass (Hz)', 85, 9500, 1700, 5)
  waveform(demo, [seed, cutoff], whoosh)
}

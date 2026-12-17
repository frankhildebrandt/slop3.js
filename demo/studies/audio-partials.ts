import { bell } from '../../examples/audio-partials.js'
import type { DemoContext } from '../context.js'
import { waveform } from './listen.js'

export default function preview(demo: DemoContext) {
  const hz = demo.slider('Root (Hz)', 110, 1100, 440)
  const mix = demo.slider('Pipe blend', 0, 1, .6, .01)
  waveform(demo, [hz, mix], bell)
}

import { percussion } from '../../examples/audio-textures.js'
import type { DemoContext } from '../context.js'
import { waveform } from './listen.js'

export default function preview(demo: DemoContext) {
  const seed = demo.slider('Surface seed', 1, 130, 73)
  const pitch = demo.slider('Pitch (Hz)', 100, 1000, 320)
  waveform(demo, [seed, pitch], percussion)
}

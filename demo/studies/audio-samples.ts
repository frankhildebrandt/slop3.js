import { oneShot } from '../../examples/audio-samples.js'
import type { DemoContext } from '../context.js'
import { listen, note, waveform } from './listen.js'
import { waveFile } from './wave-file.js'

export default function preview(demo: DemoContext) {
  const tone = demo.slider('Root (Hz)', 120, 720, 278)
  const length = demo.slider('Duration (s)', .1, 1, .77, .05)
  waveform(demo, [tone, length], note, false)
  listen(demo, 1400, async context => {
    const stats = await oneShot(context, waveFile(note(tone(), length())), .13)
    if (context.state === 'running') demo.stats({ Cached: stats.cached, Decoded: stats.decoded, Voices: stats.voices })
  })
}

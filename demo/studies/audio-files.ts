import { clipBytes } from '../../examples/audio-files.js'
import type { DemoContext } from '../context.js'
import { listen, note, sound, waveform } from './listen.js'
import { waveFile } from './wave-file.js'

export default function preview(demo: DemoContext) {
  const hz = demo.slider('Root (Hz)', 140, 740, 330)
  const length = demo.slider('Duration (s)', .1, 1, .55, .01)
  waveform(demo, [hz, length], note, false)
  listen(demo, 1300, async context => {
    const pcm = note(hz(), length())
    const url = URL.createObjectURL(new Blob([waveFile(pcm)], { type: 'audio/wav' }))
    try {
      const bytes = await clipBytes(url)
      if (context.state !== 'running') return
      demo.stats({ 'Bytes read': bytes, Samples: pcm.length })
      if (bytes) sound(context, pcm)
    } finally { URL.revokeObjectURL(url) }
  })
}

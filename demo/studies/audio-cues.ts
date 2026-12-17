import { playlist } from '../../examples/audio-cues.js'
import type { DemoContext } from '../context.js'
import { listen, note, sampleRate, waveform } from './listen.js'
import { waveFile } from './wave-file.js'

export default function preview(demo: DemoContext) {
  const hz = demo.slider('Cue (Hz)', 132, 880, 230)
  const gap = demo.slider('Gap (ms)', 0, 950, 500, 10)
  waveform(demo, [hz, gap], (tone, ms) => {
    const cue = note(tone, .3)
    const rest = Math.round(ms * sampleRate / 1000)
    const pcm = new Float32Array(cue.length * 2 + rest)
    pcm.set(cue)
    pcm.set(cue, cue.length + rest)
    return pcm
  }, false)
  listen(demo, 2200, () => {
    const media = new Audio()
    media.volume = .12
    const url = URL.createObjectURL(new Blob([waveFile(note(hz(), .3))], { type: 'audio/wav' }))
    const voice = playlist(media, gap(), { 'demo/first': url })
    const cue = () => voice.select('demo', 'first')
    let timer = 0
    media.addEventListener('ended', () => { timer = window.setTimeout(cue, gap() + 10) }, { once: true })
    cue()
    return () => {
      window.clearTimeout(timer)
      voice.dispose()
      URL.revokeObjectURL(url)
    }
  })
}

import { voiceOrganPipe } from 'slop3.js/audio/partials'
import { normalize } from 'slop3.js/audio/signal'
import { stereoField } from 'slop3.js/audio/spatial'
import { impact } from 'slop3.js/audio/textures'
import type { Animation } from '../miniature.js'

/** Treat the organ as a silent oscilloscope. Only regenerate the PCM when the tuning changes. */
export const animate: Animation = () => {
  const rate = 8000, length = 2048
  const stop = impact(rate, length / rate, 78, [1000, 80], [115, 64])
  const notes = [0, 5, 9, 12, 16, 19, 21, 24, 28]
  const pipes = notes.map(() => new Float32Array(length))
  let pitch = 0
  return (data, values, time) => {
    const root = 92 * 2 ** (values[8] * 1.82)
    if (root !== pitch) {
      pitch = root
      pipes.forEach((v, i) => {
        voiceOrganPipe(v, rate, root * 2 ** (notes[i] / 12))
        normalize(v, 1, 190)
      })
    }
    const { gain, pan } = stereoField([values[10] * 14 - 7, 0, 2.5], [0, 0, 0], 0, 16)
    data.set([gain, pan, root, values[9]])
    pipes.forEach((samples, i) => {
      const t = (time * .064 + .76 + i * .093 + values[3] * .421) % 1
      const at = Math.floor(t * length)
      const aim = .81 + (i - 4) * pan * .083
      const body = samples[at] * (.57 + values[9] * .43)
      const sound = Math.min(1, Math.abs(body + stop[at] * values[11]) * aim)
      data.set([body, sound, stop[at], t], 4 + i * 4)
    })
  }
}

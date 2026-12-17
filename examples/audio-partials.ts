import { ring, voiceOrganPipe, voiceBowl } from 'slop3.js/audio/partials'

export function bell(frequency: number, blend: number) {
  const rate = 22050, pipe = new Float32Array(rate), bowl = new Float32Array(rate)
  voiceOrganPipe(pipe, rate, frequency)
  voiceBowl(bowl, rate, frequency)
  return pipe.map((v, i) => blend * v + (1 - blend) * bowl[i] + .1 * ring(i / rate, frequency, [[2.3, .4, 9]]))
}

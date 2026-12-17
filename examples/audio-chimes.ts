import { ChimeCloud } from 'slop3.js/audio/chimes'

export function bells(context: AudioContext, base: number, rate: number) {
  return new ChimeCloud(context, context.destination, {
    rate, base, scale: [0, 4, 7], partials: [[1, 1], [2.4, .25]], peak: .04,
  })
}

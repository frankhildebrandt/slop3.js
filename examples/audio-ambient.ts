import { AmbientLoop } from 'slop3.js/audio/ambient'

export function forest(context: AudioContext, clip: AudioBuffer, gain: number) {
  const bed = new AmbientLoop(context, context.destination, async () => clip)
  bed.mix(gain, 2600)
  return () => bed.stop()
}

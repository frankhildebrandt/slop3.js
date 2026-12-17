import { SampleBank } from 'slop3.js/audio/samples'

export async function oneShot(context: AudioContext, bytes: ArrayBuffer, level: number) {
  const bank = new SampleBank({ read: async () => bytes.slice(0) })
  bank.activate(context)
  const clip = await bank.load('note')
  if (clip) bank.play(clip, context.destination, { gain: level })
  return bank.diagnostics
}

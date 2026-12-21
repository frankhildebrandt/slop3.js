import { LoopCut } from 'slop3.js/audio/loop-cut'

/** One second of audio with a short pickup and an independent six-frame picture dissolve. */
export function loopPreview(pcm: Float32Array, sampleRate: number, leadIn = .15) {
  const cut = new LoopCut({ start: .25, frames: 30, fps: 30, leadIn, sampleRate })
  return { pcm: cut.channel(pcm), picture: (frame: number) => cut.picture(frame, 6) }
}

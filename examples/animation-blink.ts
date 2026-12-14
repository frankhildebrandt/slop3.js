import { blinkTrack } from 'slop3.js/animation/blink'

const blink = blinkTrack(3.2, [.35, 2.16, 2.54], {
  closing: .09, hold: .035, opening: .17,
})

export function eyelid(seconds: number) {
  return 1 - blink(seconds)
}

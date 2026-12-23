import { selfInkingStamp } from 'slop3.js/animation/self-inking-stamp'
import { smoothstep, smoothWindow } from 'slop3.js/animation/interpolation'

const stamp = selfInkingStamp(164, 84, 22)

/** Stamp a library slip and move it only after the die has cleared the paper. */
export function librarySlip(seconds: number, stroke = 1) {
  const press = stroke * smoothWindow(.55, 1.65, 2, 3.1, seconds)
  const printed = stroke === 1 && seconds >= 1.65
  return { ...stamp(press), printed, offset: 570 * smoothstep(2.6, 4.65, seconds) }
}

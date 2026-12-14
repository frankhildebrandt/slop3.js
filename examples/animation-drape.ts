import { Drape, drapeTarget, hemOffsets } from 'slop3.js/animation/drape'

export const hem = hemOffsets(.18, .1, { width: .4, pinY: .6, drop: .5 })
const cloth = new Drape()

export function flutter(seconds: number, phase: number) {
  const [pull, swing] = drapeTarget(phase, .5, .18, .3)
  return cloth.step(seconds, pull, swing)
}

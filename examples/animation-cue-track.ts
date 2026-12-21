import { CueTrack } from 'slop3.js/animation/cue-track'

export const bearings = [[0, 'NORTH'], [1.5, 'EAST'], [3.25, 'SOUTH'], [5, 'WEST']] as const
const signs = new CueTrack(bearings, 6)

/** Reveal a second line after each change of destination. */
export function compass(seconds: number, delay = .3) {
  const cue = signs.at(seconds)
  if (!cue) return
  const reply = Math.max(0, Math.min(1, (cue.age - delay) / .32))
  return { ...cue, reply }
}

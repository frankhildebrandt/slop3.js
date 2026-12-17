import { FootfallClock } from 'slop3.js/audio/footfalls'

export function footsteps(length: number, fast: boolean) {
  const clock = new FootfallClock()
  const cues: number[] = []
  for (let i = 1; i <= 60; i++) {
    if (clock.update('ground', length / 60, 0, fast)) cues.push(i)
  }
  return cues
}

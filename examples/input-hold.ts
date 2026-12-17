import { HoldCycle } from 'slop3.js/input/hold'

export function charge(seconds: number, delay: number) {
  const hold = new HoldCycle(1, delay, .25)
  let pulses = 0
  for (let i = 0; i < Math.round(60 * seconds); i++) {
    if (hold.step(1 / 60, true) === 'pulse') pulses++
  }
  return { progress: hold.progress, pulses }
}

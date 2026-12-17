import { stormFlash } from 'slop3.js/simulation/lightning'

export function pulses(seed: number) {
  return Array.from({ length: 320 }, (_, tick) => stormFlash(seed, tick / 20, () => .9, () => .8))
}

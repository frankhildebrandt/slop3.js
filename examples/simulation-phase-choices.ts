import { PhaseChoices } from 'slop3.js/simulation/phase-choices'

export function forecast(seed: number) {
  const cycle = new PhaseChoices([['mist', 2], ['sun', 4], ['rain', 1]], seed)
  return Array.from({ length: 16 }, (_, slot) => cycle.at(slot))
}

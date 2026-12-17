import { FixedStep } from 'slop3.js/simulation/step'

export function simulate(milliseconds: number, budget: number) {
  const ticks = new FixedStep(1 / 60, budget)
  let distance = 0
  ticks.advance(milliseconds / 1000, dt => { distance += dt * 12 })
  return { distance, blend: ticks.blend }
}

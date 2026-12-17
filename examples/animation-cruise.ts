import { steadyLeg, travel } from 'slop3.js/animation/cruise'

export function departure(speed: number, time: number) {
  const cruise = steadyLeg(speed, 1, 1)
  return { cruise, position: travel(time, 0, cruise), arrival: travel(time, cruise, 0) }
}

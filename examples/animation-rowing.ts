import { rowingStroke } from 'slop3.js/animation/rowing'

export const stroke = rowingStroke({
  sweep: [-.72, .65], lift: [.18, -.54],
  rest: [.17, .04], feather: 2.5,
})

export function blades(turns: number, strength = 1) {
  return [stroke(-1, turns, strength), stroke(1, turns, strength)]
}

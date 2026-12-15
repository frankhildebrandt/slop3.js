import { stripDistance } from 'slop3.js/geometry/strip-distance'

export function landingStrip(x: number, y: number) {
  const axis = { east: .8, south: -.6 }
  const distance = stripDistance(x, y, 3, axis, 7, 2)
  return { distance, axis }
}

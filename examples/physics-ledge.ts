import { climbFrame, findClimb } from 'slop3.js/physics/ledge'

export function vault(height: number, time: number) {
  const climb = findClimb([.8, 0, 0], 0, 1, 0, ([x, y]) => x < 1 || y >= height)
  return climb && climbFrame(climb, time)
}

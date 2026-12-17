import { ladderVelocity } from 'slop3.js/physics/ladder'

export function climb(yaw: number, forward: number) {
  const input = { forward, jump: false, descend: false }
  return ladderVelocity([0, -1], yaw, input, -Math.sin(yaw) * forward, -Math.cos(yaw) * forward, true)
}

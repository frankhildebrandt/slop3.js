import { turnLook, viewDirection, movementAxes } from 'slop3.js/input/look'

export function lens(dx: number, dy: number) {
  const pose = { yaw: 0, pitch: 0 }
  turnLook(pose, dx, dy, .01)
  const speed = movementAxes(pose.yaw, { forward: 1, strafe: 0 }, 3)
  return { view: viewDirection(pose, [0, 0, 0]), speed }
}

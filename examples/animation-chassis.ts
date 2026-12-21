import { chassisPose, type WheelHeights } from 'slop3.js/animation/chassis'

/** One ramp per wheel track, the right ramp a little farther along the road. */
export function testRig(distance: number, rise = 37) {
  function bump(x: number) {
    return Math.abs(x) < 80 ? rise * (.5 + .5 * Math.cos(Math.PI * x / 80)) : 0
  }

  const track = 144, wheelbase = 216
  const rear = distance - wheelbase
  const wheels: WheelHeights = [bump(distance), bump(distance - 69), bump(rear), bump(rear - 69)]
  return { track, wheelbase, wheels, pose: chassisPose(track, wheelbase, wheels) }
}

import { FrameTimes } from 'slop3.js/render/frame-times'

export function profile(simulation: number, rendering: number) {
  const clock = new FrameTimes(['logic', 'draw'], 24, 16)
  clock.begin('active', 0, 0)
  clock.mark('logic', simulation)
  clock.mark('draw', simulation + rendering)
  clock.done(simulation + rendering)
  return clock.begin('active', simulation + rendering + 3, simulation + rendering + 3)
}

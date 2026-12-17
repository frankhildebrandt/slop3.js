import { HorizontalImpulse } from 'slop3.js/physics/impulse'

export function impulsePath(speed: number, ground: number) {
  const push = new HorizontalImpulse({ ground, air: .9, rest: .05 })
  push.push(speed, 1)
  let x = 0
  return Array.from({ length: 60 }, (_, i) => x += push.step(1 / 60, i >= 15)[0])
}

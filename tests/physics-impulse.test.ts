import { expect, test } from 'vitest'
import { HorizontalImpulse } from '../src/physics/impulse.js'

test('stacked pushes lose speed faster on the ground, then stop completely', () => {
  const kick = new HorizontalImpulse({ ground: .1, air: 1, rest: .05 })
  kick.push(6, -2)
  kick.push(4, 2)
  expect(kick.step(.1, true)).toEqual([1 / Math.E, 0])
  expect(kick.step(.1, false)[0]).toBeCloseTo(.33287108)
  expect(kick.step(1, true)).toEqual([0, 0])
  kick.push(5, 5)
  kick.reset()
  expect(kick.step(1, false)).toEqual([0, 0])
})

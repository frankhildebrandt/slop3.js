import { expect, test } from 'vitest'
import { climbFrame, findClimb } from '../src/physics/ledge.js'

test('climbing checks the ceiling and raises the feet before moving forward', () => {
  const clear = ([x, y]: number[]) => x < 1 || y >= 1.6
  const climb = findClimb([.75, 0, .5], 0, 1, 0, clear)!
  expect(climb.top).toBeCloseTo(1.6, 3)
  expect(climbFrame(climb, .24).horizontal).toBe(.75)
  const end = climbFrame(climb, .2)
  expect(end.horizontal).toBeCloseTo(1.56)
  expect(end.finished).toBe(true)
  expect(findClimb([.75, 0, .5], 0, 1, 0, p => clear(p) && (p[0] >= 1 || p[1] < 1))).toBeUndefined()
})

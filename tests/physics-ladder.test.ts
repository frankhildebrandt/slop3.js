import { expect, test } from 'vitest'
import { ladderVelocity } from '../src/physics/ladder.js'

test('a climber slides along a ladder, can hold still and can push off', () => {
  const input = { forward: 1, jump: false, descend: false }
  expect(ladderVelocity([0, -1], 0, input, 1, -2, false)).toEqual([1, 3.6, -2])
  input.forward = 0
  expect(ladderVelocity([0, -1], 0, input, 1, -.2, true)).toEqual([1, 0, 0])
  expect(ladderVelocity([0, -1], 0, input, 0, .5, true)).toBeUndefined()
})

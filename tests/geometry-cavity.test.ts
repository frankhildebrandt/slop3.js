import { expect, test } from 'vitest'
import { surfaceCavity } from '../src/geometry/cavity.js'

test('one-ring cavity distinguishes a hollow from a ridge and leaves isolated vertices flat', () => {
  const xyz = [0, 0, 0, -3, 4, 0, 3, 4, 0, 8, 7, 6]
  const up = [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]
  const pit = surfaceCavity(xyz, up, [0, 1, 2], { passes: 0 })
  expect(pit).toEqual(new Float32Array([.8, -.4, -.4, 0]))
  const ridge = surfaceCavity(xyz, up.map(v => -v), [0, 1, 2, 31], { stride: 4 })
  expect(ridge[0]).toBeCloseTo(-.05)
  expect(ridge[3]).toBe(0)
})

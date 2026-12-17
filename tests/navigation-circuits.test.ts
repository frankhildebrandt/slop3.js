import { expect, test } from 'vitest'
import { measureCircuit, railWindows, railGap } from '../src/navigation/circuits.js'

test('clipped loop intervals wrap around the closing corner and overlaps have zero gap', () => {
  const track = measureCircuit([[0, 0], [8, 0], [8, 8], [0, 8], [0, 0]])
  expect(track.length).toBe(32)
  const a = railWindows([track], [1, 0, 2, 0])
  const b = railWindows([track], [0, 2, 0, 3])
  expect(railGap(a, b)).toBe(3)
  expect(railGap(a, a)).toBe(0)
  expect(railGap(a, railWindows([track], [2, 2, 3, 3]))).toBe(Infinity)
})

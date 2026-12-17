import { expect, test } from 'vitest'
import { SnapshotPair } from '../src/simulation/snapshots.js'

test('only adjacent samples of a present entity blend, without extrapolating beyond either pose', () => {
  const pair = new SnapshotPair<string, number>(.3)
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t
  pair.receive(1).set('a', 0)
  pair.receive(1.25).set('a', 4)
  expect(pair.sample('a', 1, lerp)).toBe(0)
  expect(pair.sample('a', 1.375, lerp)).toBe(2)
  expect(pair.sample('a', 2, lerp)).toBe(4)
  pair.receive(2).set('a', 8)
  expect(pair.sample('a', 2, lerp)).toBe(8)
  pair.receive(2.1)
  expect(pair.sample('a', 2.2, lerp)).toBeUndefined()
})

test('validate the latest variant before projecting to a smaller view model', () => {
  const pair = new SnapshotPair<string, { pose: number }>(1)
  pair.receive(1).set('a', { pose: 2 })
  pair.receive(1.2).set('a', { pose: 4 })
  expect(pair.latest('a')?.pose).toBe(4)
  expect(pair.sample('a', 1.3, (a, b, t) => a.pose + (b.pose - a.pose) * t)).toBeCloseTo(3)
})

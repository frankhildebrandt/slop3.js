import { expect, test } from 'vitest'
import { workBatch, DeferredWork } from '../src/simulation/work.js'

test('sort a bounded prefix of each priority without acknowledging jobs and resume deferred work once', () => {
  const high = new Set([4, 2])
  const low = new Set([3, 1, 0])
  expect(workBatch(4, (a, b) => a - b, high, low)).toEqual([2, 4, 1, 3])
  expect(high.size + low.size).toBe(5)
  const wait = new DeferredWork<string, number>()
  wait.add('tile', 4)
  wait.add('tile', 4)
  expect([...wait.take('tile')]).toEqual([4])
  expect([...wait.take('tile')]).toEqual([])
})

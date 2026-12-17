import { expect, test } from 'vitest'
import { weightedPath } from '../src/navigation/weighted-path.js'

test('a cheaper detour replaces a queued route, and the budget counts stale pops', () => {
  const budget = { remaining: 4 }
  const route = weightedPath<string, string>('A', {
    key: v => v, goal: v => v === 'D', estimate: () => 0, attempts: 9, budget,
    expand({ at, cost }, offer) {
      if (at === 'A') { offer('B', 5); offer('C', 1) }
      if (at === 'C') offer('B', cost + 1, 'bridge')
      if (at === 'B') offer('D', cost + 4)
    },
  })
  expect(route).toBeUndefined()
  expect(budget.remaining).toBe(0)
  const path = weightedPath<number, string>(0, {
    key: n => n, goal: n => n === 3, estimate: () => 0, attempts: 5,
    expand({ at, cost }, offer) {
      if (!at) offer(2, 5)
      offer(at + 1, cost + 1, 'walk')
    },
  })
  expect(path?.map(p => [p.at, p.leg])).toEqual([[0, undefined], [1, 'walk'], [2, 'walk'], [3, 'walk']])
})

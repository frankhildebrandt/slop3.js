import { expect, test } from 'vitest'
import { sortStacks } from '../src/simulation/stack-order.js'

test('a pinned prefix survives merging, sorting and padding without aliasing old stacks', () => {
  const slots = [{ id: 2, count: 1 }, { id: 2, count: 1 }, null, { id: 1, count: 2 }, { id: 2, count: 3 }]
  const next = sortStacks(slots, 1, () => 3, (a, b) => a - b)
  expect(next).toEqual([{ id: 2, count: 1 }, { id: 1, count: 2 }, { id: 2, count: 3 }, { id: 2, count: 1 }, null])
  expect(next[0]).not.toBe(slots[0])
})

import { expect, test } from 'vitest'
import { BudgetCache } from '../src/render/cache.js'

test('refresh on read and evict under both count and byte limits', () => {
  const cache = new BudgetCache<string, number>(3, 10)
  cache.set('a', 1, 4)
  cache.set('b', 2, 2)
  cache.set('c', 3, 2)
  expect(cache.get('a')).toBe(1)
  cache.set('d', 4, 5)
  expect(cache.get('b')).toBeUndefined()
  expect(cache.get('c')).toBeUndefined()
  expect(cache.bytes).toBe(9)
  for (const key of ['x', 'y', 'z']) cache.set(key, 5, 0)
  expect(cache.get('a')).toBeUndefined()
  expect(cache.size).toBe(3)
  expect(cache.bytes).toBe(0)
})

test('reject oversize values without evicting existing data and account for replacements once', () => {
  const cache = new BudgetCache<string, number>(2, 3)
  cache.set('k', 1, 1)
  cache.set('k', 2, 3)
  expect(cache.bytes).toBe(3)
  expect(cache.set('k', 0, 4)).toBe(false)
  expect(cache.get('k')).toBe(2)
  expect(() => cache.set('k', 0, -1)).toThrow(RangeError)
  expect(cache.bytes).toBe(3)
  cache.delete('k')
  expect(cache.bytes).toBe(0)
  expect(() => new BudgetCache(0, 0)).toThrow(RangeError)
})

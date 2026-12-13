import { expect, test } from 'vitest'
import { RangePool } from '../src/ranges.js'

test('allocations require a contiguous fit and reuse the first available gap', () => {
  const pool = new RangePool(10)
  expect(pool.empty).toBe(true)
  expect(pool.take(11)).toBeUndefined()
  const first = pool.take(4)!
  const middle = pool.take(3)!
  expect(pool.empty).toBe(false)
  pool.release(first)
  expect(pool.take(5)).toBeUndefined()
  expect(pool.take(2)).toEqual({ start: 0, count: 2 })
  expect(pool.take(3)).toEqual({ start: 7, count: 3 })
  expect(pool.take(2)).toEqual({ start: 2, count: 2 })
  expect(pool.take(1)).toBeUndefined()
  expect(middle).toEqual({ start: 4, count: 3 })
})

test.each([[0, 1, 2], [2, 1, 0], [0, 2, 1]])('releasing ranges in order %i, %i, %i restores the whole pool', (a, b, c) => {
  const pool = new RangePool(9)
  const spans = [pool.take(2)!, pool.take(3)!, pool.take(4)!]
  pool.release(spans[a])
  pool.release(spans[b])
  expect(pool.empty).toBe(false)
  pool.release(spans[c])
  expect(pool.empty).toBe(true)
  expect(pool.take(9)).toEqual({ start: 0, count: 9 })
})

test('foreign, copied and stale handles cannot release a live allocation', () => {
  const pool = new RangePool(4)
  const old = pool.take(4)!
  pool.release(old)
  const current = pool.take(4)!
  expect(() => pool.release(new RangePool(4).take(4)!)).toThrow(RangeError)
  expect(() => pool.release({ ...current })).toThrow(RangeError)
  expect(() => pool.release(old)).toThrow(RangeError)
  expect(pool.take(1)).toBeUndefined()
  pool.release(current)
  expect(() => pool.release(current)).toThrow(RangeError)
  expect(pool.empty).toBe(true)
})

test.each([0, -1, 1.5, Infinity, NaN, Number.MAX_SAFE_INTEGER + 1])('rejects invalid length %s', length => {
  expect(() => new RangePool(length)).toThrow(RangeError)
  const pool = new RangePool(1)
  expect(() => pool.take(length)).toThrow(RangeError)
  expect(pool.empty).toBe(true)
})

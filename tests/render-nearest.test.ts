import { expect, test } from 'vitest'
import { Nearest } from '../src/render/nearest.js'

test('retain the closest candidates in distance order, preserving ties at the limit', () => {
  const pool = new Nearest<number>(3)
  const selected = pool.select([9, -4, 4, 0, 4, -9, 10], Math.abs, 10)
  expect(selected).toEqual([{ item: 0, distance: 0 }, { item: -4, distance: 4 }, { item: 4, distance: 4 }])
  expect(pool.select([-1, 2], Math.abs, 2)).toEqual([{ item: -1, distance: 1 }])
  expect(pool.select([], Math.abs)).toEqual([])
})

test('discard invalid distances and support a disabled budget', () => {
  const pool = new Nearest<number>(2)
  expect(pool.select([NaN, Infinity, 1, -2], n => n)).toEqual([{ item: 1, distance: 1 }])
  expect(new Nearest<number>(0).select([1], Math.abs)).toEqual([])
  expect(() => new Nearest<number>(.5)).toThrow(RangeError)
})

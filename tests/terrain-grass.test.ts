import { expect, test } from 'vitest'
import { grassPatch, grassStride } from '../src/terrain/grass.js'

const patch = { x: 5, y: 4, z: -3, count: 3, vigor: .5, scale: 2, style: 4 }

test('append pairs around a shared root and keep the last blade of an odd patch', () => {
  const rows = [11]
  grassPatch(rows, patch, (index, lane) => lane === 643 && index > 0 ? .75 : .5)
  expect(grassStride).toBe(7)
  expect(rows.shift()).toBe(11)
  expect(rows.length).toBe(21)
  expect(rows.slice(0, 3)).toEqual([5.5, 4, -2.5])
  expect(rows[3]).toBeCloseTo(.54)
  expect(rows[4]).toBeCloseTo(Math.PI)
  expect(rows[5]).toBeCloseTo(.0185)
  expect(rows[6]).toBe(4)
  expect(rows.slice(7, 14)).toEqual(rows.slice(0, 7))
  expect(rows[14]).toBeCloseTo(5.67)
})

test('empty patches do not sample, malformed patches leave existing data intact', () => {
  const rows: number[] = []
  const fail = () => { throw new Error('unexpected random sample') }
  grassPatch(rows, { ...patch, count: 0 }, fail)
  for (const field of [{ count: .5 }, { count: -1 }, { scale: 0 }, { vigor: 2 }, { y: NaN }]) {
    expect(() => grassPatch(rows, { ...patch, ...field }, fail)).toThrow(RangeError)
  }
  expect(rows).toEqual([])
})

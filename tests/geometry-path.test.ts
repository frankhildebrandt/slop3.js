import { expect, test } from 'vitest'
import { Path2 } from '../src/geometry/path.js'

test('distances follow segment lengths and select the outgoing segment at corners', () => {
  const path = new Path2([[1, 1], [4, 5], [14, 5]])
  expect(path.offsets).toEqual([0, 5, 15])
  expect(path.length).toBe(15)
  expect(path.at(2.5)).toEqual({ index: 0, t: .5, distance: 2.5, x: 2.5, y: 3 })
  expect(path.at(5)).toEqual({ index: 1, t: 0, distance: 5, x: 4, y: 5 })
  expect(path.at(-1).x).toBe(1)
  expect(path.at(18).x).toBe(14)
  expect(path.at(-1, true).x).toBe(13)
  expect(path.at(30, true).x).toBe(1)
})

test('duplicate points retain their original indices and cannot create a zero divisor', () => {
  const vertices: [number, number][] = [[0, 0], [0, 0], [2, 0], [2, 0]]
  const path = new Path2(vertices)
  vertices[2][0] = 50
  expect(path.at(0).index).toBe(1)
  expect(path.at(8)).toEqual({ index: 1, t: 1, distance: 2, x: 2, y: 0 })
  expect(() => new Path2([])).toThrow(RangeError)
  expect(() => new Path2([[0, 0], [0, 0]])).toThrow(RangeError)
  expect(() => new Path2([[0, 0], [Infinity, 0]])).toThrow(RangeError)
})

test('repeating a measured fractional corner takes the outgoing segment on the first lap', () => {
  const path = new Path2([[0, 0], [1.1, 0], [1.1, 101]])
  expect(path.at(path.offsets[1], true)).toEqual(path.at(path.offsets[1]))
})

test('repeating a fractional corner stays on the same side before and after a lap', () => {
  const path = new Path2([[0, 0], [1.1, 0], [1.1, 101]])
  for (const lap of [-7, 1, 5]) {
    const d = path.length * lap + 1.1
    expect(path.at(d, true)).toEqual(path.at(1.1))
    expect(path.at(d - .00001, true).index).toBe(0)
    expect(path.at(d + .00001, true).index).toBe(1)
  }
})

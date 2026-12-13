import { expect, test } from 'vitest'
import { bucketSize, VisibleRanges } from '../src/ranges.js'

/** Reproduce the vertex shader's bounded lookup and unsigned addition using only the uploaded region. */
function sources(ranges: VisibleRanges, start: number, count: number) {
  const table = new Uint32Array(ranges.data.length)
  table.set(ranges.data.subarray(ranges.offset, ranges.offset + ranges.length), ranges.offset)
  return Array.from({ length: count }, (_, i) => {
    const vertex = start + i
    let entry = table[ranges.buckets - 1 - Math.floor(vertex / bucketSize)]
    for (let step = 0; step < bucketSize; step++, entry += 2) {
      if (vertex < table[entry]) return (vertex + table[entry + 1]) >>> 0
    }
    throw new RangeError('No visible range covers vertex ' + vertex)
  })
}

test('separate draws in one bucket preserve order, repeated spans and negative source offsets', () => {
  const ranges = new VisibleRanges(15, 4)
  const a = { start: 0, count: 3 }, b = { start: 9, count: 6 }
  ranges.begin()
  expect(ranges.start([b, a])).toBe(0)
  expect(ranges.start([{ start: 6, count: 3 }, a])).toBe(9)
  expect(sources(ranges, 0, 9)).toEqual([9, 10, 11, 12, 13, 14, 0, 1, 2])
  expect(sources(ranges, 9, 6)).toEqual([6, 7, 8, 0, 1, 2])
})

test('a full bucket of tiny spans can precede a draw spanning multiple bucket boundaries', () => {
  const tail = 3 * bucketSize
  const ranges = new VisibleRanges(tail + 3, bucketSize + 2)
  const tiny = Array.from({ length: bucketSize }, (_, i) => ({ start: bucketSize - i - 1, count: 1 }))
  ranges.begin()
  ranges.start(tiny)
  expect(ranges.start([{ start: tail, count: 3 }, { start: bucketSize, count: 2 * bucketSize }])).toBe(bucketSize)
  expect(sources(ranges, 0, bucketSize)).toEqual(tiny.map(span => span.start))
  expect(sources(ranges, bucketSize, 3)).toEqual([tail, tail + 1, tail + 2])
  expect(sources(ranges, bucketSize + 3, 2 * bucketSize)).toEqual(
    Array.from({ length: 2 * bucketSize }, (_, i) => bucketSize + i))
})

test('each pass resets both capacity limits and replaces the previous lookup', () => {
  const ranges = new VisibleRanges(12, 2)
  ranges.begin()
  ranges.start([{ start: 9, count: 3 }])
  expect(ranges.fits(9, 1)).toBe(true)
  expect(ranges.fits(10, 1)).toBe(false)
  expect(ranges.fits(6, 2)).toBe(false)
  ranges.begin()
  expect(ranges.fits(12, 2)).toBe(true)
  expect(ranges.start([{ start: 3, count: 6 }])).toBe(0)
  expect(ranges.length).toBe(3)
  expect(sources(ranges, 0, 6)).toEqual([3, 4, 5, 6, 7, 8])
})

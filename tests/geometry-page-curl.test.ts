import { expect, test } from 'vitest'
import { curlPage, type PageCurl } from '../src/geometry/page-curl.js'

const crease: PageCurl = { origin: [1, 0], direction: [8, 0], radius: 2 }

test('leaves the flat side fixed, follows a semicircle and returns the rest of the sheet parallel', () => {
  const points = Float32Array.of(0, 1, 0, 1, 1, 0, 1 + Math.PI, 1, 0, 1 + 2 * Math.PI, 1, 0, 5 + 2 * Math.PI, 1, 0)
  const copy = points.slice()
  const out = curlPage(points, crease)
  const expected = [0, 1, 0, 1, 1, 0, 3, 1, 2, 1, 1, 4, -3, 1, 4]
  out.forEach((v, i) => expect(v).toBeCloseTo(expected[i], 5))
  expect(points).toEqual(copy)
})

test('an angled fold preserves distances along the crease and reuses an output buffer across seeks', () => {
  const flat = Float32Array.of(3, 4, 2, 7, 1, 2)
  const options = { ...crease, direction: [3, 4] as const }
  const out: Float32Array = new Float32Array(flat.length)
  expect(curlPage(flat, options, out)).toBe(out)
  expect(out[3] - out[0]).toBeCloseTo(4)
  expect(out[4] - out[1]).toBeCloseTo(-3)
  expect(out[5]).toBe(out[2])
  expect(out[2]).toBeGreaterThan(2)
  curlPage(flat, { ...options, direction: [-3, -4] }, out)
  expect(out).toEqual(flat)
})

test('rejects invalid creases and buffer dimensions', () => {
  for (const options of [{ ...crease, radius: 0 }, { ...crease, radius: NaN }, { ...crease, direction: [0, 0] as const },
    { ...crease, origin: [0, Infinity] as const }]) {
    expect(() => curlPage(new Float32Array(), options)).toThrow(RangeError)
  }
  expect(() => curlPage(new Float32Array(2), crease)).toThrow(RangeError)
  expect(() => curlPage(new Float32Array(6), crease, new Float32Array(3))).toThrow(RangeError)
})

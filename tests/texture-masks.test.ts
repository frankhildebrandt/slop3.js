import { expect, test } from 'vitest'
import { noiseTile, tileNoise } from '../src/materials/tile-noise.js'
import { strokeMask, strokeStage } from '../src/materials/stroke-mask.js'

test('periodic samples wrap both axes, including negative coordinates', () => {
  for (const seed of [0, 941]) {
    const sample = (x: number, y: number) => tileNoise(x, y, 7, seed)
    expect(sample(-.1, .09)).toBeCloseTo(sample(.9, -1.91), 12)
    expect(sample(0, .7)).toEqual(sample(1, .7))
    expect(sample(.5, 0)).toEqual(sample(.5, 1))
  }
  expect(() => tileNoise(0, 0, .5)).toThrow(RangeError)
})

test('noise tiles sample texel centers and accept custom grid hashes', () => {
  const layers = [{ cells: 2, seed: 5, weight: 1 }, { cells: 4, seed: 10, weight: 3 }]
  const data = noiseTile(4, layers, (x, z, seed) => (x + z + seed) / 20)
  expect(data[0]).toBe(Math.round((5.3125 / 20 + 11 / 20 * 3) / 4 * 255))
  expect(new Set(data).size).toBeGreaterThan(1)
  expect(() => noiseTile(8, [])).toThrow(RangeError)
  expect(() => noiseTile(0, layers)).toThrow(RangeError)
})

test('a later stroke fills an earlier edge without delaying its reveal or wrapping rows', () => {
  const pixels = strokeMask(4, [[[0, 0], [0, 3]], [[1, 0], [3, 0]]])
  expect([...pixels.slice(4, 8)]).toEqual([1, 0, 0, 255])
  expect([...pixels.slice(12, 16)]).toEqual([2, 0, 0, 255])
  expect([...pixels.slice(16, 20)]).toEqual([1, 0, 0, 255])
  expect([...pixels.slice(20, 24)]).toEqual([1, 255, 0, 255])
  expect([...pixels.slice(24, 28)]).toEqual([0, 0, 0, 0])
  expect([-.1, 0, .1, .5, .51, 2].map(t => strokeStage(t, 2))).toEqual([0, 0, 1, 1, 2, 2])
  expect(() => strokeMask(3, [[[0, 0], [3, 0]]])).toThrow(RangeError)
  expect(() => strokeMask(3, Array(256).fill([[1, 2]]))).toThrow(RangeError)
})

import { expect, test } from 'vitest'
import { streamers } from '../examples/animation-paper-strip.js'
import { paperStrip } from '../src/animation/paper-strip.js'

const strip = { length: 4, width: .3, phase: 3.2, wind: -1.2 }
const sample = (travel: number) => paperStrip(travel, strip, new Float32Array(6 * 21))

test('the slot holds the full width until the cut, even while the tip curls', () => {
  for (const t of [0, .1, .9, 1]) {
    const points = sample(t)
    expect(points[0]).toBeCloseTo(-.15)
    expect(points[3]).toBeCloseTo(.15)
    for (const i of [1, 2, 4, 5]) expect(Math.abs(points[i])).toBe(0)
    if (t > 0) expect(points.at(-2)).toBeLessThan(0)
  }
  expect(sample(1.3)[1]).toBeLessThan(0)
})

test('links and widths survive bending, twisting, release and falling', () => {
  for (const t of [0, .2, .75, 1, 1.01, 1.4, 1.9, 2]) {
    const xyz = sample(t)
    let last: number[] | undefined
    for (let i = 0; i < xyz.length; i += 6) {
      const span = [0, 1, 2].map(j => xyz[i + j] - xyz[i + j + 3])
      const center = [0, 1, 2].map(j => (xyz[i + j] + xyz[i + j + 3]) / 2)
      expect(Math.hypot(...span)).toBeCloseTo(strip.width, 5)
      const previous = last
      if (previous) {
        const link = center.map((v, j) => v - previous[j])
        expect(Math.hypot(...link)).toBeCloseTo(strip.length * Math.min(t, 1) / 20, 5)
        expect(link.reduce((sum, v, j) => sum + v * span[j], 0)).toBeCloseTo(0, 5)
      }
      last = center
    }
  }
})

test('the cut has no jump and a seek rewrites the supplied mesh', () => {
  const held = sample(1), loose = sample(1.000001)
  expect(Math.max(...held.map((value, i) => Math.abs(value - loose[i])))).toBeLessThan(.0001)
  expect(paperStrip(1, strip, loose)).toBe(loose)
  expect(loose).toEqual(held)
  const show = streamers()
  const ref = show(.75, 1)[0].xyz.slice()
  show(2, 3)
  expect(show(.75, 1)[0].xyz).toEqual(ref)
})

test('invalid strip inputs leave the target untouched', () => {
  const out = new Float32Array(12).fill(9)
  for (const travel of [-1, 2.01, NaN, Infinity]) expect(() => paperStrip(travel, strip, out)).toThrow(RangeError)
  for (const change of [{ length: 0 }, { width: -1 }, { length: Infinity }, { phase: NaN }, { wind: Infinity }]) {
    expect(() => paperStrip(1, { ...strip, ...change }, out)).toThrow(RangeError)
  }
  for (const size of [0, 6, 15]) expect(() => paperStrip(0, strip, new Float32Array(size))).toThrow(RangeError)
  expect([...out]).toEqual(Array(12).fill(9))
})

import { expect, test } from 'vitest'
import { lookout } from '../examples/animation-venetian-blind.js'
import { venetianBlind } from '../src/animation/venetian-blind.js'

const blind = venetianBlind(4, 20, 4)

test('the first pivot stays fixed as the rail collects slats from the bottom', () => {
  const down = blind(0, 1)
  expect(down.rail).toBe(80)
  expect(down.slat(3)).toEqual({ drop: 60, angle: 1 })
  const middle = blind(.5, 1)
  expect(middle.rail).toBe(48)
  expect([0, 1, 2, 3].map(middle.slat)).toEqual([
    { drop: 0, angle: 1 }, { drop: 20, angle: 1 }, { drop: 40, angle: 0 }, { drop: 44, angle: 0 },
  ])
  const up = blind(1, -1)
  expect(up.rail).toBe(16)
  expect(up.slat(0)).toEqual({ drop: 0, angle: 0 })
  expect(up.slat(3)).toEqual({ drop: 12, angle: 0 })
  expect(down.slat(3)).toEqual({ drop: 60, angle: 1 })
})

test('the active slat loses projected height continuously in either tilt direction', () => {
  for (const tilt of [-Math.PI / 2, -.67, 0, .39, Math.PI / 2]) {
    for (let n = 0; n <= 80; n++) {
      const { rail, slat } = blind(n / 80, tilt)
      expect(rail).toBeCloseTo(80 - n * .8, 10)
      for (let i = 0; i < 4; i++) {
        const { angle, drop } = slat(i)
        const gap = (i === 3 ? rail : slat(i + 1).drop) - drop
        expect(gap).toBeGreaterThanOrEqual(4 - 1e-10)
        expect(gap).toBeLessThanOrEqual(20 + 1e-10)
        expect(Math.sin(angle)).toBeCloseTo(Math.sin(tilt) * (gap - 4) / 16, 10)
      }
    }
  }
})

test('one pivot can turn flat in place and the example reverses exactly', () => {
  const sample = venetianBlind(1, 30, 2)(.5, Math.PI / 2)
  expect(sample.rail).toBe(16)
  expect(sample.slat(0).angle).toBeCloseTo(Math.PI / 6)
  expect(lookout(0, 1).rail).toBe(264)
  expect(lookout(15, 1).rail).toBe(36)
  expect(lookout(30, 1)).toEqual(lookout(0, 1))
})

test('rejects invalid dimensions, samples and indices', () => {
  for (const args of [[0, 2, 1], [1.5, 2, 1], [1, 2, 2], [1, 2, 0], [1, 2, NaN], [2, Number.MAX_VALUE, 1]]) {
    expect(() => venetianBlind(args[0], args[1], args[2])).toThrow(RangeError)
  }
  for (const lift of [NaN, -1, 1.01]) expect(() => blind(lift, 0)).toThrow(RangeError)
  for (const tilt of [NaN, Infinity, -1.6]) expect(() => blind(0, tilt)).toThrow(RangeError)
  for (const i of [NaN, 1.2, 4, -1]) expect(() => blind(1, 0).slat(i)).toThrow(RangeError)
})

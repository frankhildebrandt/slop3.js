import { expect, test } from 'vitest'
import { Drape, drapeTarget, hemOffsets } from '../src/animation/drape.js'

test('the pin stays fixed and the hem trails with mirrored lateral lift', () => {
  const cut = { pinY: 1.2, drop: .39, width: .4 }
  expect(hemOffsets(.4, 1.2, cut)).toBeUndefined()
  const left = hemOffsets(-.4, .8, cut)!
  expect(left.trailing).toEqual([-.022, .036, -.101])
  expect(left.sideways).toEqual([.4 * .149, -.035, -.054])
  expect(hemOffsets(.4, 1.005, cut)!.trailing[0]).toBeCloseTo(.011)
  expect(() => hemOffsets(.4, 0, { ...cut, drop: 0 })).toThrow(RangeError)
})

test('one stride drives two pulls and reverses the sideways swing', () => {
  const a = drapeTarget(.2, .6, .1, .3), b = drapeTarget(.7, .6, .1, .3)
  expect(b[0]).toBeCloseTo(a[0])
  expect(b[1]).toBeCloseTo(-a[1])
  expect(a[2]).toBe(0)
})

test('lag is independent of frame subdivisions, caps stalls and respects externally edited weights', () => {
  const weights = [0, 0, 7]
  const over = new Drape(weights), split = new Drape()
  const first = over.step(.7, .8, -.3)
  expect(first).toBe(weights)
  expect(first[0]).toBeCloseTo(.8 * (1 - Math.exp(-1.1) * (Math.cos(2.2) + .5 * Math.sin(2.2))), 12)
  split.step(.04, .8, -.3)
  const second = split.step(.06, .8, -.3)
  expect(first[1]).toBeCloseTo(second[1], 12)
  weights[0] = .6
  expect(over.step(-1, 1, 1)).toEqual([.6, first[1], 7])
  for (let i = 0; i < 120; i++) over.step(1 / 60, 0, 0)
  expect(weights[0]).toBeCloseTo(0, 6)
  expect(weights[1]).toBeCloseTo(0, 6)
  expect(weights[2]).toBe(7)
})

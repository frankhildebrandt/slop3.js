import { expect, test } from 'vitest'
import { CloudDecks } from '../src/animation/cloud-decks.js'

const dry = { cloud: 0, rain: 0, snow: 0, storms: 0 }

test('lower and deepen both cloud decks as a front moves in', () => {
  const decks = new CloudDecks()
  const clear = decks.sample(dry)
  expect(clear[0]).toEqual({ base: 482, thickness: 110, cover: 0, weight: 1 })
  expect(clear[1].weight).toBe(0)
  const [a, b] = decks.sample({ ...dry, cloud: 1, rain: 1 })
  expect(a).toBe(clear[0])
  expect(a).toEqual({ base: 203, thickness: 261, cover: 1, weight: 1 })
  expect([b.base, b.thickness, b.weight]).toEqual([758, 244, 1])
  expect(b.cover).toBeCloseTo(.94)
})

test('snow drives a slightly weaker front and one unit scale applies to both layers', () => {
  const [lower, high] = new CloudDecks(.1).sample({ ...dry, snow: 1, storms: .2 })
  expect(lower.base).toBeCloseTo(23.09)
  expect(high.cover).toBeCloseTo(.144)
  expect(high.thickness).toBeCloseTo(23.36)
  expect(() => new CloudDecks(0)).toThrow(RangeError)
})

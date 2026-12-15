import { expect, test } from 'vitest'
import { LIGHT_FADE_SECONDS, LightSlots, litRank } from '../src/lighting/slots.js'

const lamp = (key: string) => ({ key })
const keys = (slots: LightSlots<{ key: string }>, count: number) =>
  Array.from({ length: count }, (_, index) => slots.at(index)?.source.key ?? '-')

test('a lamp joining the budget fades in and the lamp it replaces fades out in place', () => {
  const slots = new LightSlots<{ key: string }>(4)
  slots.assign([lamp('a'), lamp('b')], 2, true)
  expect(keys(slots, 2)).toEqual(['a', 'b'])
  expect(slots.at(0)!.weight).toBe(1)
  slots.assign([lamp('a'), lamp('c')], 3, false)
  expect(keys(slots, 3)).toEqual(['a', 'b', 'c'])
  expect(slots.at(2)!.weight).toBe(0)
  slots.fade(LIGHT_FADE_SECONDS / 2)
  expect(slots.at(1)!.weight).toBeCloseTo(.5)
  expect(slots.at(2)!.weight).toBeCloseTo(.5)
  slots.fade(LIGHT_FADE_SECONDS)
  expect(keys(slots, 3)).toEqual(['a', '-', 'c'])
  expect(slots.weights[2]).toBe(1)
})

test('without a free slot the faintest fading lamp makes room', () => {
  const slots = new LightSlots<{ key: string }>(2)
  slots.assign([lamp('a'), lamp('b')], 2, true)
  slots.assign([lamp('a'), lamp('c')], 2, false)
  expect(keys(slots, 2)).toEqual(['a', 'c'])
  expect(slots.at(1)!.weight).toBe(0)
})

test('when both slots fade, the dimmer one is reused first', () => {
  const slots = new LightSlots<{ key: string }>(2)
  slots.assign([lamp('a'), lamp('b')], 2, true)
  slots.assign([lamp('a')], 2, false)
  slots.fade(LIGHT_FADE_SECONDS / 2)
  slots.assign([lamp('c')], 2, false)
  expect(keys(slots, 2)).toEqual(['a', 'c'])
  expect([...slots.weights]).toEqual([1, 0])
})

test('a lit lamp ranks closer, so two nearly equal lamps do not swap back and forth', () => {
  const slots = new LightSlots<{ key: string }>(1)
  slots.assign([lamp('a')], 1, true)
  expect(litRank(slots, 'a', 100)).toBeLessThan(litRank(slots, 'b', 90))
  expect(litRank(slots, 'a', 100)).toBeGreaterThan(litRank(slots, 'b', 40))
})

test('a returning key reverses its fade in place and updates the source', () => {
  const slots = new LightSlots<{ key: string }>(2)
  const weights = slots.weights
  slots.assign([lamp('a'), lamp('b')], 2, true)
  slots.assign([lamp('b')], 2, false)
  slots.fade(LIGHT_FADE_SECONDS / 4)
  expect(slots.isLit('a')).toBe(false)
  expect(weights[0]).toBe(.84375)
  const updated = lamp('a')
  slots.assign([lamp('b'), updated], 2, false)
  expect(slots.at(0)?.source).toBe(updated)
  expect(slots.at(0)?.weight).toBe(weights[0])
  slots.fade(LIGHT_FADE_SECONDS / 4)
  expect(slots.weights).toBe(weights)
  expect([...weights]).toEqual([1, 1])
})

test('reducing the budget clears unused weights and permits disabling all lights', () => {
  const slots = new LightSlots<{ key: string }>(2)
  slots.assign([lamp('a'), lamp('b')], 2, true)
  slots.assign([lamp('b')], 1, true)
  expect(keys(slots, 2)).toEqual(['b', '-'])
  expect([...slots.weights]).toEqual([1, 0])
  slots.assign([lamp('b')], 0, false)
  expect(keys(slots, 2)).toEqual(['-', '-'])
  expect([...slots.weights]).toEqual([0, 0])
})

test('invalid budgets and time steps leave active slots unchanged', () => {
  const slots = new LightSlots<{ key: string }>(1)
  slots.assign([lamp('a')], 1, true)
  for (const count of [-1, .5, NaN, Infinity]) {
    expect(() => new LightSlots(count)).toThrow(RangeError)
    expect(() => slots.assign([], count, true)).toThrow(RangeError)
  }
  expect(() => slots.assign([], 2, true)).toThrow(RangeError)
  expect(() => slots.fade(-1)).toThrow(RangeError)
  expect(() => slots.fade(NaN)).toThrow(RangeError)
  expect(slots.at(0)).toEqual({ source: lamp('a'), weight: 1 })
})

test('active keys track assigned slots through overflow, fade-out and budget shrink', () => {
  const slots = new LightSlots<{ key: string }>(2)
  slots.assign([lamp('a'), lamp('b'), lamp('c')], 2, true)
  expect(slots.isLit('c')).toBe(false)
  slots.assign([lamp('b')], 2, false)
  expect(slots.at(0)?.weight).toBe(1)
  expect(slots.isLit('a')).toBe(false)
  slots.assign([lamp('c')], 1, false)
  expect(slots.isLit('b')).toBe(false)
  expect(slots.isLit('c')).toBe(true)
})

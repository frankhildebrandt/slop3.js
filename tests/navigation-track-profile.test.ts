import { expect, test } from 'vitest'
import { trackProfile, profileDistance, profileHeight } from '../src/navigation/track-profile.js'

test('pick a nearby straight section including its metadata and interpolate along a reversed axis', () => {
  const section = { from: [2, 20], to: [2, 0], heights: [5, 15, 5], id: 1 } as const
  const sections = [section]
  expect(trackProfile(sections, 5, 8)?.id).toBe(1)
  expect(trackProfile(sections, 8, 8)).toBeUndefined()
  expect(profileDistance(section, 9, 15)).toBe(5)
  expect(profileHeight(section, 5)).toBe(10)
  expect(profileDistance(section, 0, -2)).toBe(20)
})

test('clamp both ends and reject coordinates that would leave the spatial index unbounded', () => {
  const part = { from: [2, 20], to: [2, 0], heights: [5, 15, 3] } as const
  expect(profileHeight(part, -1)).toBe(5)
  expect(profileHeight(part, 22)).toBe(3)
  expect(() => trackProfile([{ ...part, from: [Infinity, 0] }], 1, 0)).toThrow(RangeError)
  expect(() => trackProfile([{ ...part, from: [1, 2] }], 1, 0)).toThrow(RangeError)
})

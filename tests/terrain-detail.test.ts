import { expect, test } from 'vitest'
import { DetailSphere } from '../src/terrain/detail.js'

test('retain tangential blocks while rejecting a distant layer above the same column', () => {
  const sphere = new DetailSphere(8)
  expect(sphere.intersectsColumn(500, 0)).toBe(true)
  expect(sphere.update([0, 0, 0], 8)).toBe(true)
  expect(sphere.intersectsColumn(-16, 0)).toBe(true)
  expect(sphere.intersects(-16, 0, 0)).toBe(true)
  expect(sphere.intersects(-16, 1, 0)).toBe(false)
  expect(sphere.intersects(-20, 0, 0, 12, 2, 1)).toBe(true)
  expect(sphere.containsCube(-4, -4, -4, 8)).toBe(true)
  expect(sphere.containsCube(-8, -4, -4, 8)).toBe(false)
  expect(sphere.update([0, 0, 0], 8)).toBe(false)
  expect(sphere.update([0, 0, 0], 8, false)).toBe(true)
  expect(sphere.update([1, 0, 0], 7, false)).toBe(false)
})

test('cull the distant mesh only when its entire box lies strictly inside the requested radius', () => {
  const sphere = new DetailSphere(4)
  const bounds = { min: { x: -3, y: -4, z: 0 }, max: { x: 1, y: 2, z: 0 } }
  expect(sphere.containsInterior(bounds, 6)).toBe(false)
  sphere.update([0, 0, 0], 8)
  expect(sphere.containsInterior(bounds, 5)).toBe(false)
  expect(sphere.containsInterior(bounds, 5.01)).toBe(true)
  expect(() => sphere.update([NaN, 0, 0], 5)).toThrow(RangeError)
  expect(() => sphere.update([0, 0, 0], -4)).toThrow(RangeError)
  expect(() => new DetailSphere(0)).toThrow(RangeError)
})

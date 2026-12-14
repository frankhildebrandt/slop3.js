import { expect, test } from 'vitest'
import { palms } from '../demo/gpu/effects/atoll/palms.js'
import { meadow } from '../demo/gpu/effects/monarch/meadow.js'
import { fortress } from '../demo/gpu/effects/citadel/fortress.js'

test('the same palm bends inward on both banks and retains raised and hanging fronds', () => {
  const { model, instances } = palms()
  expect(model.length % 12).toBe(0)
  expect(model.every(Number.isFinite)).toBe(true)
  const ys = model.filter((_, i) => i % 4 === 1 && model[i + 2] > 0)
  expect(Math.max(...ys)).toBeGreaterThan(1)
  expect(Math.min(...ys)).toBeLessThan(.75)
  expect(instances.length % 8).toBe(0)
  expect(instances.length).toBeGreaterThan(64)
  const x: number[] = []
  for (let i = 0; i < instances.length; i += 8) {
    x.push(instances[i])
    expect(instances[i] * instances[i + 6]).toBeLessThan(0)
  }
  expect(Math.min(...x)).toBeLessThan(-.5)
  expect(Math.max(...x)).toBeGreaterThan(.5)
})

test('the blade stream matches the indexed template and spans multiple depth layers', () => {
  const { model, instances } = meadow()
  expect(model.length % 24).toBe(0)
  expect(model.length).toBeGreaterThan(24)
  expect(instances.length % 8).toBe(0)
  expect(instances.length).toBeGreaterThan(8000)
  expect(instances.every(Number.isFinite)).toBe(true)
  const bands = new Set<number>()
  for (let i = 0; i < instances.length; i += 8) {
    expect(instances[i + 3]).toBeGreaterThan(0)
    bands.add(Math.floor(instances[i + 2]))
  }
  expect(bands.size).toBeGreaterThan(4)
})

test('the floating castle merges adjacent faces across its balconies and keeps tile draw order', () => {
  const { corners, faces } = fortress()
  expect(corners.length % 48).toBe(0)
  expect(corners.length / 48).toBeLessThan(faces)
  expect(corners.every(Number.isFinite)).toBe(true)
  const orders = new Set<number>(), tiles = new Set<number>()
  let last = -1
  for (let i = 0; i < corners.length; i += 8) {
    const order = corners[i + 7]
    if (order < last) throw new Error('Out-of-order tile')
    orders.add(order)
    tiles.add(corners[i + 3])
    last = order
  }
  expect(orders.size).toBeGreaterThan(8)
  expect(tiles.size).toBeGreaterThan(8)
})

import { expect, test } from 'vitest'
import { FireMotes } from '../src/geometry/fire-motes.js'

const seed = (x: number, y: number, z: number, salt: number) => (x + y + z + salt) / 1024

test('flames write smoke above the supplied offset, embers, then fire in back-to-front batches', () => {
  const motes = new FireMotes(1, seed)
  motes.add([1, 2, -3], 'fire', [.25, .5, .75])
  expect(motes.count).toBe(17)
  expect([...motes.positions.slice(0, 3)]).toEqual([1.25, Math.fround(3.09), -2.25])
  expect(motes.shapes[0]).toBe(seed(1, 78, -3, 921))
  expect([2, 14, 26].map(i => motes.shapes[i])).toEqual([1, 2, 0])
  expect(() => motes.add([0, 0, 0], 'torch')).toThrow(RangeError)
  motes.clear()
  motes.add([0, 0, 0], 'torch')
  expect(motes.count).toBe(7)
  expect(motes.shapes[3]).toBe(2)
})

test('colored trails retain their heading, and mist takes a seeded angle', () => {
  const motes = new FireMotes(2, seed)
  motes.add([0, 0, 0], 'fire', undefined, { motion: 'trail', color: [1, .5, .25], heading: 0, height: 1 })
  motes.add([0, 0, 0], 'fire', undefined, { motion: 'mist', color: [0, 1, 0], height: 2 })
  expect(motes.count).toBe(23)
  expect([...motes.shapes.slice(1, 3)]).toEqual([0, 5])
  expect([...motes.colors.slice(0, 3)]).toEqual([1, .5, .25])
  expect(motes.shapes[61]).toBeCloseTo(seed(0, 7, 0, 631) * Math.PI * 2)
  expect(motes.shapes[62]).toBe(4)
  expect(motes.positions[46]).toBe(2)
})

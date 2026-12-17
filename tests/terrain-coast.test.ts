import { expect, test } from 'vitest'
import { CoastalProfile } from '../src/terrain/coast.js'

test('blend inland relief across a shallow coast into the deep ocean and close rising banks at the boundary', () => {
  const shore = new CoastalProfile(30, 12, -300)
  expect(shore.coast(30, 120)).toBe(120)
  expect(shore.coast(10, 30)).toBe(32)
  expect(shore.floor(-60, 25)).toBe(-300)
  expect(shore.bed(-60, 25, 1, -8)).toBe(-8)
  expect(shore.bed(-60, 1, 1, -8)).toBe(-300)
  expect(shore.bed(-60, 25, 0, 5)).toBe(-300)
})

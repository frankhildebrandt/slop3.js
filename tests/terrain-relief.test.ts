import { expect, test } from 'vitest'
import { smoothRelief, rockTerraces, expandedRelief } from '../src/terrain/relief.js'

test('terracing preserves flat levels while a basin cuts below its base terrain', () => {
  expect(smoothRelief(3, 7, 5)).toBe(.5)
  expect(rockTerraces(-5, 5)).toBe(-5)
  expect(rockTerraces(10.5, 5)).toBe(10)
  expect(expandedRelief([32, 0, 0, 0, 'basin', 10], 0, 0, 0, 0, 0)).toBe(22)
})

import { expect, test } from 'vitest'
import { cloudStreets, streetLift } from '../src/physics/cloud-streets.js'

test('only sunlit land with a breeze generates rows, and lift peaks below their ceiling', () => {
  const conditions = { east: .4, south: .2, cloud: .45 }
  const rows = cloudStreets([0, 0, 0], 88, conditions, 1, 200, 320, () => 10)
  expect(rows).toHaveLength(18)
  expect(cloudStreets([0, 0, 0], 88, conditions, 0, 200, 320, () => 10)).toHaveLength(0)
  expect(cloudStreets([0, 0, 0], 88, conditions, 1, 200, 320, () => undefined)).toHaveLength(0)
  const { x, z, ceiling } = rows[0]
  expect(ceiling).toBeLessThanOrEqual(320)
  expect(streetLift(rows[0], [x, ceiling, z])).toBe(0)
  expect(streetLift(rows[0], [x, ceiling - 50, z])).toBeCloseTo(rows[0].strength)
})

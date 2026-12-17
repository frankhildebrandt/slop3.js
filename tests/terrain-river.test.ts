import { expect, test } from 'vitest'
import { RiverChannel, riverbed } from '../src/terrain/river.js'

test('a channel widens downhill, stops at sea level and leaves deep ocean floors undisturbed', () => {
  const river = new RiverChannel([[0, 12, 0], [20, 2, 0]], 6, 4)
  expect(river.sample(10, 0)).toEqual({ level: 7, distance: 0, width: 4 })
  expect(river.sample(0, 20)).toBeUndefined()
  expect(riverbed(22, river.sample(10, 0)!, 4)).toBe(4)
  expect(riverbed(-20, river.sample(20, 8)!, 4)).toBe(-20)
})

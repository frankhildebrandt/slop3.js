import { expect, test } from 'vitest'
import { supportHeight, ringStand } from '../src/navigation/footing.js'

test('search prefers high floors with clearance and orders nearby columns by ring', () => {
  const top = (y: number) => y < 2 ? y + .5 : undefined
  expect(supportHeight(1, 1, top, () => true)).toBe(1.5)
  expect(supportHeight(1, 1, top, y => y < 1)).toBe(.5)
  expect(ringStand([-.1, 1, 0], 1, x => x === -1 ? undefined : 2)).toEqual([-1.5, 2, -.5])
})

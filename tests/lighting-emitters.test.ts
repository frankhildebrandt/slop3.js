import { expect, test } from 'vitest'
import { EmitterList } from '../src/lighting/emitters.js'

const lamp = (x: number, reach = 1, particles = true) => ({ location: [x, 0, 0] as const, reach, particles })

test('light rank and source reach are independent of the nearest particle budget', () => {
  const list = new EmitterList<ReturnType<typeof lamp>>(4, 2)
  const a = lamp(-3), b = lamp(2), c = lamp(1), d = lamp(4, 3, false)
  list.select([a, b, c, d], [0, 0, 0], 2, (s, d2) => s === d ? 0 : d2)
  expect(list.lights).toEqual([d, c, b])
  expect(list.particles).toEqual([c, b])
  list.select([a], [-3, 0, 0], 1)
  expect(list.lights).toEqual([a])
  expect(list.particles).toEqual([a])
})

test('a rank tie uses distance then input order and excludes the outer radius', () => {
  const a = lamp(1), b = lamp(-1), c = lamp(2)
  const list = new EmitterList(2, 3)
  list.select([c, b, a], [0, 0, 0], 2, () => 0)
  expect(list.lights).toEqual([b, a, c])
  expect(list.particles).toEqual([b, a])
  expect(() => new EmitterList(1, -1)).toThrow(RangeError)
})

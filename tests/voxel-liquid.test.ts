import { expect, test } from 'vitest'
import { LiquidFlow } from '../src/voxel/liquid.js'

test('falling cells settle one layer per tick without leaking mass or creating fluid', () => {
  const column = [0, 0, 16]
  const flow = new LiquidFlow({
    index: (_x, y) => y,
    coordinates: y => [0, y, 0],
    passable: (x, y, z) => !x && !z && y >= 0 && y < 3,
    read: (_x, y) => column[y],
    compare: (a, b) => a - b,
    write(x, y, z, n, falling) {
      column[y] = falling ? -1 : n
      flow.wake(x, y, z)
      return true
    },
  }, 16, .1)
  flow.wake(0, 2, 0)
  expect(flow.advance(.05)).toBe(false)
  expect(flow.advance(.05)).toBe(true)
  expect(column).toEqual([0, -1, 0])
  flow.advance(.1)
  expect(column).toEqual([16, 0, 0])
})

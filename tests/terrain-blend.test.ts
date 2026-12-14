import { expect, test } from 'vitest'
import { blendGrid } from '../src/terrain/blend.js'

test('blend from a resident edge through the patch and snap exposed edges to the coarse outline', () => {
  const grid = blendGrid(4, 1, (dx, dz) => dx < 0 ? 'near' : dz > 0 ? 'far' : 'blend',
    (u, v, weight, rim) => ({ u, v, weight, rim }))
  expect(grid).toHaveLength(25)
  expect(grid.slice(5, 10).map(p => p.weight)).toEqual([0, .15625, .5, .84375, 1])
  expect(grid[21]).toEqual({ u: 1, v: 4, weight: 1, rim: true })
  expect(grid[9]).toEqual({ u: 4, v: 1, weight: 1, rim: false })
})

test('a diagonal neighbour influences both axes equally and grid steps must meet the far corner', () => {
  const corner = (dx: number, dz: number) => dx === -1 && dz === -1 ? 'near' as const : 'blend' as const
  expect(blendGrid(4, 2, corner, (_x, _z, w) => w)).toEqual([0, .5, 1, .5, .5, 1, 1, 1, 1])
  expect(() => blendGrid(4, 3, corner, () => 0)).toThrow(RangeError)
})

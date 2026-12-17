import { expect, test } from 'vitest'
import { visitVoxels } from '../src/voxel/ray.js'

test('a corner crossing skips side cells and a custom test can terminate a ray with null', () => {
  const x: number[] = []
  const hit = visitVoxels([0, .5, 0], [-1, 0, -1], 3, (at, direction, start, end, axis) => {
    x.push(at[0])
    expect(at[0]).toBe(at[2])
    expect(axis).toBe(0)
    expect(direction[2]).toBeCloseTo(-.7071)
    if (at[0] === -1) {
      expect(start).toBe(0)
      expect(end).toBeCloseTo(Math.SQRT2)
      return
    }
    return null
  })
  expect(hit).toBeNull()
  expect(x).toEqual([-1, -2])
})

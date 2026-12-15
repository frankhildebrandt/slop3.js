import { expect, test } from 'vitest'
import { liquidSurface } from '../src/voxel/submersion.js'

test('resolve fractional water below a solid ceiling at negative coordinates', () => {
  const read = (x: number, y: number, z: number): number => x === -2 && z === 1 && y <= 3 ? 2 : 0
  const height = (_read: typeof read, x: number, _y: number, z: number) => x + z
  expect(liquidSurface([-1.25, 1.5, 1.75], read, 8, n => n === 2, height)).toBe(3.5)
})

test('limit vertical work and return the eye level when no liquid is present', () => {
  expect(liquidSurface([0, -2.75, 0], () => 0, 6, Boolean, () => 1)).toBe(-2.75)
  expect(liquidSurface([0, 2.3, 0], () => 7, 4, Boolean, () => .75)).toBe(6.75)
  expect(() => liquidSurface([0, 0, 0], () => 0, Infinity, Boolean, () => 0)).toThrow(RangeError)
})

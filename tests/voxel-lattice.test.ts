import { expect, test } from 'vitest'
import { neighborAt } from '../src/voxel/neighborhood.js'
import { CellLattice, cardinalOffsets, planeOffsets, faceOffsets } from '../src/voxel/lattice.js'

test('round trip shifted and negative layers with independent width and depth', () => {
  const block = new CellLattice(7, 5, [-3, -2, 1], 70)
  expect(block.index(-3, -2, 1)).toBe(70)
  for (let i = -70; i < 211; i++) {
    const p = block.coordinates(i)
    expect(block.index(...p)).toBe(i)
    expect(block.height(i)).toBe(p[1])
  }
  expect(() => new CellLattice(0, 4)).toThrow(RangeError)
})

test('neighbor order keeps axis faces before diagonals or vertical offsets', () => {
  expect(planeOffsets.slice(0, 4)).toEqual(cardinalOffsets)
  expect(new Set(planeOffsets.map(String)).size).toBe(8)
  expect(faceOffsets.map(([x, y, z]) => Math.hypot(x, y, z))).toEqual([1, 1, 1, 1, 1, 1])
})

test('supply the same eight neighbors that the mesh reader addresses, including both positive Z corners', () => {
  const values = planeOffsets.map(([x, z]) => [x, z])
  for (const [x, z] of planeOffsets) {
    expect(neighborAt(16, [0, 0], values, x * 16, z * 16)).toEqual([x, z])
  }
})

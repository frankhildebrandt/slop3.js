import { expect, test } from 'vitest'
import { TerrainRing } from '../src/terrain/ring.js'

test('each uncovered tile touching a resident is visited once in stable order, including diagonal joins', () => {
  const grid = Uint8Array.of(1, 0, 1, 0, 0, 0)
  const ring = new TerrainRing(3, 2, (x, z, mode) => ({ x, z, above: mode(0, -1), left: mode(-1, 0) }))
  const cells: number[] = []
  ring.visit(grid, i => cells.push(i), [2, 0])
  expect(cells).toEqual([1, 4, 5, 3])
  expect(ring.at(grid, 1, 0)).toEqual({ x: 1, z: 0, above: 'far', left: 'near' })
  expect(ring.at(grid, 2, 1)).toEqual({ x: 2, z: 1, above: 'near', left: 'blend' })
  expect(ring.at(grid, 2, 0)).toBeUndefined()
  expect(ring.at(grid, -1, 1)).toBeUndefined()
})

test('reuse unaffected results, track neighbour changes two cells away and drop stale edges on edits', () => {
  const ring = new TerrainRing(6, 3, () => ({}))
  const mask = new Uint8Array(18)
  mask[6] = mask[11] = 255
  const left = ring.at(mask, 1, 1)
  const right = ring.at(mask, 4, 1)
  expect(ring.at(mask, 1, 1)).toBe(left)
  ring.invalidate(0, 1)
  const edited = ring.at(mask, 1, 1)
  expect(edited).not.toBe(left)
  expect(ring.at(mask, 4, 1)).toBe(right)
  mask[9] = 255
  expect(ring.at(mask, 1, 1)).not.toBe(edited)
  mask.fill(0)
  ring.visit(mask, () => { throw new Error('Unexpected patch') })
  mask[11] = 255
  expect(ring.at(mask, 4, 1)).not.toBe(right)
})

test('reject a mask with the wrong stride even on an empty scan', () => {
  const ring = new TerrainRing(3, 2, () => 0)
  expect(() => ring.visit(new Uint8Array(0), () => {})).toThrow(RangeError)
  expect(() => ring.at(new Uint8Array(4), 0, 0)).toThrow(RangeError)
  expect(() => new TerrainRing(1.5, 2, () => 0)).toThrow(RangeError)
})

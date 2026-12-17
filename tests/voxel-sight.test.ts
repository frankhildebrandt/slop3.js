import { expect, test } from 'vitest'
import { clearSight } from '../src/voxel/sight.js'

test('sight leaves endpoint cells open and resolves exact edge crossings in X then Y order', () => {
  const visited: string[] = []
  expect(clearSight([.5, .5, 0], [2.5, 2.5, 0], 10, (x, y) => {
    visited.push(x + ',' + y)
    return false
  })).toBe(true)
  expect(visited).toEqual(['1,0', '1,1', '2,1'])
  expect(clearSight([1, 0, 0], [-2, 0, 0], 10, x => x === 0)).toBe(false)
  expect(clearSight([1, 0, 0], [10, 0, 0], 1, x => x === 3)).toBe(true)
})

import { expect, test } from 'vitest'
import { packPaths, pathAt } from '../src/terrain/path-table.js'

test('store signed coordinates, heights and unsigned materials in a transferable table', () => {
  const paths = packPaths([[0, -4, 65535], [-1, -32768, 0], [1, 0, 7], [1, 2, 4]])
  expect(pathAt(paths, 0)).toEqual([-4, 65535])
  expect(pathAt(paths, -1)).toEqual([-32768, 0])
  expect(pathAt(paths, 1)).toEqual([2, 4])
  expect(pathAt(paths, 42)).toBeUndefined()
  expect(() => packPaths([[0x7fffffff, 0, 0]])).toThrow()
  expect(() => packPaths([[1, 32768, 1]])).toThrow()
  expect(() => pathAt(new Int32Array([1, 0]), 3)).toThrow()
})

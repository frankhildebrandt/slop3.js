import { expect, test } from 'vitest'
import { Neighborhood } from '../src/navigation/neighbors.js'

test('a circular search visits negative and adjacent tiles once and includes its boundary', () => {
  const grid = new Neighborhood<string>(4)
  grid.add([-3, -4], 'near')
  grid.add([4, 4], 'far')
  grid.add([5, 0], 'edge')
  expect(grid.nearby([0, 0], 5)).toEqual(['near', 'edge'])
  expect(grid.nearby([4, 4], 0)).toEqual(['far'])
  expect(() => new Neighborhood(0)).toThrow(RangeError)
  expect(() => grid.nearby([0, 0], Infinity)).toThrow(RangeError)
})

import { expect, test } from 'vitest'
import { bodyBounds, boxOverlapsCell, intersectsCells } from '../src/physics/cells.js'

test('feet clear the supporting cell, and partial shapes reject empty space', () => {
  const box = bodyBounds([-.5, 1, .5], .3, 1.8)
  const read = (_x: number, y: number) => y
  expect(intersectsCells(box, read, id => id === 0)).toBe(false)
  expect(intersectsCells(box, read, id => id === 2)).toBe(true)
  expect(intersectsCells(box, read, id => id === 2, (_, cell, min, max) =>
    boxOverlapsCell(min, max, cell, [[0, .8, 0], [1, 1, 1]]))).toBe(false)
})

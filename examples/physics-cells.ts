import { bodyBounds, boxOverlapsCell, intersectsCells } from 'slop3.js/physics/cells'

export function headroom(x: number, height: number) {
  const box = bodyBounds([x, 0, .5], .3, height)
  const blocked = intersectsCells(box, (x, y) => x === 2 && y === 1 ? 1 : 0, Boolean,
    (_, cell, min, max) => boxOverlapsCell(min, max, cell, [[0, .5, 0], [1, 1, 1]]))
  return { box, blocked }
}

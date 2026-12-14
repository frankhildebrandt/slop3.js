import { subdivideTriangle } from 'slop3.js/geometry/subdivide'

export function sail(limit = .4) {
  return subdivideTriangle([
    [-1, -1, 0], [1, -.8, 0], [-1, 1, 0],
  ], limit, { axes: 'xy', maxDepth: 10 })
}

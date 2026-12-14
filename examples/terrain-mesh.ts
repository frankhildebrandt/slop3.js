import { terrainMesh } from 'slop3.js/terrain/mesh'

export function ridge(side: number, heights: Int16Array, relief = 3, span = 4) {
  return terrainMesh({ side, rows: side, step: 1, heights }, {
    span,
    refine: (a, b, c, d, peak) =>
      Math.max(a, b, c, d, peak) - Math.min(a, b, c, d, peak) >= relief,
  })
}

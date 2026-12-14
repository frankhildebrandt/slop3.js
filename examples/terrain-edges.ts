import { edgeHeight, terrainEdges } from 'slop3.js/terrain/edges'

export function ridgeLine(heights: Int16Array, vertices: Int32Array, span: number) {
  const grid = { side: heights.length, rows: 1, step: 1, heights }
  const edges = terrainEdges(grid, vertices, span, -10)
  return (x: number) => edgeHeight(edges, x, 0)
}

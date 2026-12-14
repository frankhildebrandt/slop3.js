import { TerrainRing } from 'slop3.js/terrain/ring'

export function shoreline(width: number, rows: number) {
  const ring = new TerrainRing(width, rows, (_x, _z, mode) =>
    [mode(-1, 0), mode(1, 0), mode(0, -1), mode(0, 1)].filter(side => side === 'near').length)
  return (mask: Uint8Array) => {
    const cells = new Map<number, number>()
    ring.visit(mask, (i, edges) => cells.set(i, edges))
    return cells
  }
}

import { coverageBand, CoverageMask } from 'slop3.js/voxel/coverage'

export function survey(side: number) {
  const grid = new CoverageMask(side)
  return (cx: number, cz: number, radius: number) => {
    for (let z = 0; z < side; z++) for (let x = 0; x < side; x++) {
      grid.set(x, z, Math.hypot(x - cx, z - cz) < radius)
    }
    grid.update()
    return grid
  }
}

export function boundary(mask: Uint8Array, side: number) {
  const edge = new Uint8Array(mask.length)
  coverageBand(mask, edge, side)
  return edge
}

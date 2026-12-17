import { DisplacementSearch } from 'slop3.js/voxel/displacement'

export function displace(depth: number, amount: number) {
  const grid = {
    index: (_x: number, y: number) => y,
    volume: (_x: number, y: number) => y < depth ? 16 : 0,
    passable: (x: number, y: number, z: number) => !x && !z && y >= 0 && y < 10,
  }
  return new DisplacementSearch(grid, 16, 10).makeRoom([0, 0, 0], amount)
}

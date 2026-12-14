import { CellReach } from 'slop3.js/voxel/reach'

export function flood(x: number, z: number, radius: number, open: (x: number, z: number) => boolean) {
  const area = new CellReach([x, 0, z], radius, (i, j, k) => j === 0 && open(i, k))
  return (i: number, k: number) => area.reaches([i, 0, k])
}

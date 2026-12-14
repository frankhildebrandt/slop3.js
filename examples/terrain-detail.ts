import { DetailSphere } from 'slop3.js/terrain/detail'

export function distanceBand(x: number, z: number, radius: number) {
  const area = new DetailSphere(1)
  area.update([x, .5, z], radius)
  return (col: number, row: number) => {
    if (!area.intersectsColumn(col, row)) return 'far'
    return area.containsCube(col, 0, row, 1) ? 'near' : 'rim'
  }
}

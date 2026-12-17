import { packPaths, pathAt } from 'slop3.js/terrain/path-table'

export function causeway(length: number, hill: number) {
  const cells: [number, number, number][] = []
  for (let x = 0; x < length; x++) cells.push([x, Math.round(hill * Math.sin(x / 4)), 7])
  const paths = packPaths(cells)
  return cells.map(([x]) => pathAt(paths, x)![0])
}

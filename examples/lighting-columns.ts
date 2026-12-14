import { lightColumns } from 'slop3.js/lighting/columns'

export function dirtyTiles(x: number, z: number, reach: number) {
  const field = { origin: [0, 0, 0] as const, width: 72, depth: 48, size: 4 }
  const lamp = { cell: [x, 0, z] as const, reach }
  return lightColumns([lamp], field, source => source.reach)
}

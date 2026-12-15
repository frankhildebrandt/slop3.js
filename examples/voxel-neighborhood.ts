import { neighborhood } from 'slop3.js/voxel/neighborhood'

export function mosaic(size: number, missing: number) {
  const column = (id: number) => new Uint16Array(size ** 2).fill(id)
  const around = Array.from({ length: 8 }, (_, i) => i === missing ? undefined : column(i + 1))
  return neighborhood(size, column(9), around, (data, x, _, z) => data?.[x + size * z] ?? 0)
}

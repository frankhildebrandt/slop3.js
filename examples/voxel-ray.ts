import { firstVoxel } from 'slop3.js/voxel/ray'

export function beam(x: number, z: number, radians: number, reach: number,
  wall: (x: number, z: number) => boolean) {
  const dx = Math.cos(radians), dz = Math.sin(radians)
  const hit = firstVoxel([x, .5, z], [dx, 0, dz], reach, (i, _, k) => wall(i, k))
  const distance = hit?.distance ?? reach
  return { hit, end: [x + dx * distance, z + dz * distance] as const }
}

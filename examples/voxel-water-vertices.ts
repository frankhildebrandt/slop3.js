import { WaterVertices } from 'slop3.js/voxel/water-vertices'

export function current(level: number) {
  const water = new WaterVertices((x, y) => y < 0 ? 1 : x < 2 ? 2 : 3, {
    size: 4, minY: -2, maxDepth: 8,
    height: id => id === 3 ? level : 1, falling: 2,
  })
  return water.at(2, 0, 2)
}

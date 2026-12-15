import { oceanPlane } from 'slop3.js/three/ocean-plane'

export function seaFloor(cells: number, depth: number) {
  const water = oceanPlane(cells, depth)
  const { waterDepth, waterFlow } = water.attributes
  for (let i = 0; i < waterDepth.count; i++) waterFlow.setX(i, .2)
  return water
}

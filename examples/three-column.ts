import { StreamColumn } from 'slop3.js/three/column'
import { Group } from 'three'

export function tower(limit: number) {
  const root = new Group()
  const tower = new StreamColumn(0, 0)
  for (let y = 0; y < 8; y++) tower.createLayer(y)
  tower.updateVisibility({
    intersectsColumn: () => true,
    intersects: (_, y) => y < limit,
  }, root)
  return tower
}

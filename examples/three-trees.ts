import { treeInstances } from 'slop3.js/three/trees'
import type { BufferGeometry, Material } from 'three'

export function lean(model: BufferGeometry, material: Material, reach: number, depth: number) {
  const rows = Float32Array.of(0, -depth, 0, 8 + depth, 1, .9, reach, 0)
  const trees = treeInstances(model, material, rows, { rootDepth: depth, hub: .9 })
  return {
    trees,
    dispose() {
      trees.removeFromParent()
      trees.dispose()
    },
  }
}

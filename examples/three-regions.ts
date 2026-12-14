import { regionGroup } from 'slop3.js/three/regions'
import { BufferAttribute, Mesh, type Material } from 'three'

export function drawRegions(mesh: Parameters<typeof regionGroup>[0] & { positions: Float32Array },
  material: Material, drop: number) {
  const position = new BufferAttribute(mesh.positions, 3)
  const group = regionGroup(mesh, { position }, material, drop)
  return {
    group,
    dispose() {
      group.removeFromParent()
      group.traverse(object => {
        if (object instanceof Mesh) object.geometry.dispose()
      })
    },
  }
}

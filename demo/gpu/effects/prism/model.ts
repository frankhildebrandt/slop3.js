import { BufferGeometry, Group, InstancedBufferAttribute, Mesh } from 'three'
import { StreamColumn } from 'slop3.js/three/column'
import { SectionView } from 'slop3.js/three/section-view'
import { TerrainGeometry } from 'slop3.js/three/terrain-geometry'
import { InstanceStorage } from 'slop3.js/three/instance-storage'
import { cubeFaces, SurfaceBuffer } from 'slop3.js/voxel/surfaces'

/** Unroll the shared template for texture-based vertex fetch. The final component identifies the lit face. */
function template(geometry: BufferGeometry) {
  const pos = geometry.getAttribute('position'), normal = geometry.getAttribute('normal')
  const model: number[] = []
  for (const i of geometry.index!.array) {
    const face = normal.getX(i) + normal.getY(i)*2 + normal.getZ(i)*3
    model.push(pos.getX(i)-.5, pos.getY(i)-.5, pos.getZ(i)-.5, face)
  }
  return model
}

/** Stage one set of transforms for both camera passes. The gallery owns its GPU uploads. */
export function prismStack() {
  const bars = new SurfaceBuffer(cubeFaces)
  bars.cuboid(0,0,0, [[0,0,0],[1,1,1]], () => 0)
  const surface = bars.pack()!
  const geometry = new TerrainGeometry(surface)
  const model = template(geometry)
  const scene = new Group(), column = new StreamColumn(0,0)
  const sections = new SectionView<Group>({ create: () => new Mesh(new TerrainGeometry(surface)) })
  const indices = new Map<Group, number>()
  sections.setNative({ remove: layer => indices.delete(layer) })
  const transforms = new Float32Array(72 * 16)
  for (let i = 0; i < 72; i++) {
    const layer = column.createLayer(i - 4)
    indices.set(layer,i)
    sections.register(layer,layer)
  }
  column.updateVisibility({ intersectsColumn: () => true, intersects: (_,y) => y >= 0 && y < 64 }, scene)
  scene.updateMatrixWorld()
  sections.refresh(scene)
  for (const [layer, i] of indices) layer.matrixWorld.toArray(transforms, i*16)

  const storage = new InstanceStorage(InstancedBufferAttribute)
  const source = new InstancedBufferAttribute(transforms, 16)
  const front = storage.get(source, geometry), mirror = storage.get(source, geometry)
  const instances: number[] = []
  for (const layer of sections.visible) {
    const offset = indices.get(layer)! * 16
    for (const sign of [1,-1]) {
      const matrix = sign === 1 ? front.array : mirror.array
      const y = matrix[offset+13] / 63
      const waist = .75 + .25 * Math.cos(6.283 * y)
      instances.push(matrix[offset+12], y, matrix[offset+14], sign, waist, Math.sin(y*13.), Math.cos(y*13.), y*2-1)
    }
  }
  sections.dispose()
  geometry.dispose()
  storage.dispose()
  return { model, instances }
}

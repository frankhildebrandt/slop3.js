import { InstanceStorage, type InstanceBackend } from 'slop3.js/three/instance-storage'
import { BufferGeometry, InstancedBufferAttribute } from 'three'
import { StorageInstancedBufferAttribute } from 'three/webgpu'

export function instances(backend: InstanceBackend<StorageInstancedBufferAttribute>, matrices: Float32Array) {
  const storage = new InstanceStorage(StorageInstancedBufferAttribute, backend)
  const model = new BufferGeometry()
  const source = new InstancedBufferAttribute(matrices, 16)
  const attribute = storage.get(source, model)
  return {
    attribute, model,
    dispose() {
      model.dispose()
      storage.dispose()
    },
  }
}

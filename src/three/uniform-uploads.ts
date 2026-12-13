import { REVISION } from 'three/webgpu'

interface UniformBinding {
  readonly isUniformsGroup?: boolean
  readonly updateRanges: readonly unknown[]
  readonly buffer: ArrayBufferView
  clearUpdateRanges(): void
}

/**
 * Three r183 writes each changed uniform separately. For small groups the complete CPU copy
 * is cheaper to send once. An empty range list requests that upload and clears Three's range cache.
 * Install once on an initialized renderer and call the returned function to restore the backend.
 */
export function batchUniformUploads(backend: object) {
  if (REVISION !== '183' || !('updateBinding' in backend) || typeof backend.updateBinding !== 'function') return () => {}
  const upload = backend.updateBinding
  const batched = (binding: UniformBinding) => {
    if (binding.isUniformsGroup && binding.updateRanges.length > 1 && binding.buffer.byteLength <= 2048) {
      binding.clearUpdateRanges()
    }
    upload.call(backend, binding)
  }
  backend.updateBinding = batched
  return () => {
    if (backend.updateBinding === batched) backend.updateBinding = upload
  }
}

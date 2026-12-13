import { REVISION } from 'three/webgpu'
import type { Data3DTexture, Texture } from 'three/webgpu'

interface TextureState {
  texture?: GPUTexture
  version: number
}

/**
 * Upload a tightly packed RGBA8 volume in one write instead of one per slice on Three r183.
 * Keep the holder when replacing its texture. Use the renderer's queue and detach before disposal.
 */
export function batchVolumeUploads(backend: object, queue: GPUQueue, volume: { value: Data3DTexture }) {
  if (REVISION !== '183' || !('isWebGPUBackend' in backend) || backend.isWebGPUBackend !== true ||
    !('updateTexture' in backend) || typeof backend.updateTexture !== 'function' ||
    !('get' in backend) || typeof backend.get !== 'function') return () => {}
  const upload = backend.updateTexture
  const state = backend.get.bind(backend) as (texture: Texture) => TextureState | undefined
  let attached = true
  const batched = (source: Texture, options: { image?: unknown }) => {
    const texture = volume.value
    if (!attached || source !== texture || !texture.isData3DTexture || texture.isRenderTargetTexture || texture.flipY ||
      (options?.image !== undefined && options.image !== texture.image)) return upload.call(backend, source, options)
    const target = state(texture)
    const { data, width, height, depth } = texture.image
    if (target?.texture?.format !== 'rgba8unorm' || !(data instanceof Uint8Array) || !(data.buffer instanceof ArrayBuffer) ||
      data.byteLength !== width * height * depth * 4 || !data.byteLength) return upload.call(backend, source, options)
    const layout = { offset: data.byteOffset, bytesPerRow: width * 4, rowsPerImage: height }
    queue.writeTexture({ texture: target.texture }, data.buffer, layout, { width, height, depthOrArrayLayers: depth })
    target.version = texture.version
  }
  backend.updateTexture = batched
  return () => {
    attached = false
    if (backend.updateTexture === batched) backend.updateTexture = upload
  }
}

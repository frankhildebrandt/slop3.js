import { batchVolumeUploads } from 'slop3.js/three/volume-uploads'
import { Data3DTexture, type WebGPURenderer } from 'three/webgpu'

/** Use the initialized renderer's device. Bind texture in a material and mark it dirty after editing pixels. */
export function createVolume(renderer: WebGPURenderer, device: GPUDevice) {
  const pixels = new Uint8Array(16 * 16 * 16 * 4)
  const texture = new Data3DTexture(pixels, 16, 16, 16)
  const detach = batchVolumeUploads(renderer.backend, device.queue, { value: texture })
  texture.needsUpdate = true
  return {
    texture, pixels,
    dispose() {
      detach()
      texture.dispose()
    },
  }
}

import { Data3DTexture, DataTexture } from 'three/webgpu'
import { expect, test, vi } from 'vitest'
import { batchVolumeUploads } from '../src/three/volume-uploads.js'

function setup() {
  const volume = { value: new Data3DTexture(new Uint8Array(4 * 3 * 5 * 4), 4, 3, 5) }
  const state = { texture: { format: 'rgba8unorm' }, version: -1 }
  const writeTexture = vi.fn()
  const queue = { writeTexture } as unknown as GPUQueue
  const upload = vi.fn()
  const backend = { isWebGPUBackend: true, updateTexture: upload, get: () => state }
  const detach = batchVolumeUploads(backend, queue, volume)
  return { volume, backend, upload, writeTexture, state, queue, detach }
}

test('one write covers every RGBA slice including the offset of a replacement volume', () => {
  const { volume, backend, upload, writeTexture, state } = setup()
  const old = volume.value
  const pixels = new Uint8Array(4 + 7 * 3 * 7 * 4).subarray(4)
  volume.value = new Data3DTexture(pixels, 7, 3, 7)
  volume.value.needsUpdate = true
  backend.updateTexture(volume.value, { image: volume.value.image })
  expect(writeTexture).toHaveBeenCalledExactlyOnceWith({ texture: state.texture }, pixels.buffer,
    { offset: 4, bytesPerRow: 28, rowsPerImage: 3 }, { width: 7, height: 3, depthOrArrayLayers: 7 })
  expect(state.version).toBe(volume.value.version)
  expect(upload).not.toHaveBeenCalled()
  backend.updateTexture(old, {})
  expect(upload).toHaveBeenCalledExactlyOnceWith(old, {})
  expect(upload.mock.contexts[0]).toBe(backend)
})

test('unrelated textures and unsupported uploads keep the original Three path', () => {
  const { volume, backend, upload, writeTexture, state } = setup()
  backend.updateTexture(new DataTexture(), {})
  volume.value.flipY = true
  backend.updateTexture(volume.value, {})
  volume.value.flipY = false
  backend.updateTexture(volume.value, { image: {} })
  state.texture.format = 'rgba16float'
  backend.updateTexture(volume.value, {})
  expect(upload).toHaveBeenCalledTimes(4)
  expect(writeTexture).not.toHaveBeenCalled()
  expect(state.version).toBe(-1)
})

test('missing, incorrectly sized and non-byte data fall back without updating the texture version', () => {
  const { volume, backend, upload, writeTexture, state } = setup()
  for (const data of [null, new Uint8Array(7), new Uint16Array(4)]) {
    volume.value = new Data3DTexture(data, 1, 1, 2)
    backend.updateTexture(volume.value, {})
  }
  expect(upload).toHaveBeenCalledTimes(3)
  expect(writeTexture).not.toHaveBeenCalled()
  expect(state.version).toBe(-1)
})

test('cleanup restores only its own hook and tolerates an incompatible backend', () => {
  const { volume, backend, upload, queue, detach, writeTexture } = setup()
  expect(backend.updateTexture).not.toBe(upload)
  detach()
  expect(backend.updateTexture).toBe(upload)
  const remove = batchVolumeUploads(backend, queue, volume)
  const previous = backend.updateTexture
  const next = backend.updateTexture = vi.fn((...args) => previous(...args))
  remove()
  expect(backend.updateTexture).toBe(next)
  backend.updateTexture(volume.value, {})
  expect(upload).toHaveBeenCalledExactlyOnceWith(volume.value, {})
  expect(writeTexture).not.toHaveBeenCalled()
  const unsupported = { updateTexture: upload, get: backend.get }
  batchVolumeUploads(unsupported, queue, volume)()
  expect(unsupported.updateTexture).toBe(upload)
})

import { expect, test } from 'vitest'
import { BufferGeometry, InstancedBufferAttribute, MeshBasicMaterial } from 'three'
import { vi } from 'vitest'
import { StorageInstancedBufferAttribute } from 'three/webgpu'
import { InstanceStorage } from '../src/three/instance-storage.js'

const source = () => new InstancedBufferAttribute(new Float32Array(32), 16)

test('reuses the CPU array, preserving WebGL attributes and destroying uploaded views exactly once', () => {
  const backend = { get: () => ({ buffer: {} }), destroyAttribute: vi.fn() }
  const store = new InstanceStorage(StorageInstancedBufferAttribute, backend)
  const attr = source(), model = new BufferGeometry()
  const view = store.get(attr, model)
  expect(store.get(attr, model)).toBe(view)
  expect(view.array).toBe(attr.array)
  expect(view).toBeInstanceOf(StorageInstancedBufferAttribute)
  expect(view.count).toBe(2)
  expect(attr).not.toHaveProperty('isStorageInstancedBufferAttribute')
  model.dispose()
  store.dispose()
  expect(backend.destroyAttribute).toHaveBeenCalledExactlyOnceWith(view)
})

test('tracks shared models and optional material ownership independently', () => {
  const backend = { get: () => ({ buffer: {} }), destroyAttribute: vi.fn() }
  const store = new InstanceStorage(StorageInstancedBufferAttribute, backend)
  const a = new BufferGeometry(), b = new BufferGeometry(), attr = source()
  const shared = new MeshBasicMaterial(), single = new MeshBasicMaterial()
  const releaseShared = vi.spyOn(shared, 'dispose'), releaseSingle = vi.spyOn(single, 'dispose')
  const view = store.get(attr, a, shared)
  expect(store.get(attr, b, shared)).toBe(view)
  store.get(source(), a, single)
  a.dispose()
  expect(releaseSingle).toHaveBeenCalledOnce()
  expect(releaseShared).not.toHaveBeenCalled()
  expect(backend.destroyAttribute).toHaveBeenCalledOnce()
  expect(backend.destroyAttribute.mock.calls[0][0]).not.toBe(view)
  store.dispose()
  b.dispose()
  expect(releaseShared).toHaveBeenCalledOnce()
  expect(backend.destroyAttribute).toHaveBeenCalledTimes(2)
  expect(backend.destroyAttribute.mock.calls[1][0]).toBe(view)
})

test('skips release of unallocated GPU buffers and rejects incompatible instance formats', () => {
  const backend = { get: () => ({}), destroyAttribute: vi.fn() }
  const store = new InstanceStorage(StorageInstancedBufferAttribute, backend), model = new BufferGeometry()
  store.get(source(), model)
  expect(() => store.get(new InstancedBufferAttribute(new Float32Array(8), 4, true), model)).toThrow(RangeError)
  expect(() => store.get(new InstancedBufferAttribute(new Float32Array(8), 4, false, 2), model)).toThrow(RangeError)
  store.dispose()
  expect(backend.destroyAttribute).not.toHaveBeenCalled()
})

test('can stage immutable views when an external renderer owns uploads', () => {
  const store = new InstanceStorage(InstancedBufferAttribute)
  const model = new BufferGeometry()
  const attr = source()
  const view = store.get(attr, model)
  model.dispose()
  expect(store.get(attr, model)).not.toBe(view)
  store.dispose()
})

import { BufferAttribute, BufferGeometry, Matrix4, MeshBasicMaterial } from 'three'
import { afterEach, expect, test, vi } from 'vitest'
import { StaticGeometry } from '../src/three/batches.js'

function triangle() {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3))
  geometry.setAttribute('color', new BufferAttribute(new Uint8Array([0, 128, 255]), 1, true))
  geometry.setIndex([0, 1, 2])
  return geometry
}

function fixture() {
  vi.stubGlobal('GPUBufferUsage', { COPY_SRC: 4, COPY_DST: 8 })
  const destroy = vi.fn(), writeBuffer = vi.fn()
  const device = { createBuffer: () => ({ destroy }), queue: { writeBuffer } } as unknown as GPUDevice
  const storage = new StaticGeometry(device, { position: 3, color: 1 }, 6, 6, 3)
  const material = new MeshBasicMaterial()
  const world = new Matrix4().makeTranslation(20, 0, 1)
  const get = (geometry: BufferGeometry) => storage.get(geometry, world, material)
  return { storage, world, get, writeBuffer, destroy }
}

afterEach(() => vi.unstubAllGlobals())

test('static meshes share storage and select their own matrix without changing the source', () => {
  const { get, writeBuffer, world, storage } = fixture()
  const first = triangle(), second = triangle()
  const a = get(first)!
  expect(get(first)).toBe(a)
  world.makeTranslation(80, 4, 2)
  const b = get(second)!
  expect(a.page).toBe(b.page)
  expect(writeBuffer).toHaveBeenCalledTimes(2)
  expect(writeBuffer).toHaveBeenLastCalledWith(b.page.source, 12, new Uint32Array([3, 4, 5]))
  expect(b.page.geometry.attributes.color.getX(1)).toBeCloseTo(128 / 255)
  expect(b.page.geometry.attributes.batchSlot.getX(3)).toBe(1)
  expect(storage.transforms.array[12]).toBe(20)
  expect(storage.transforms.array[28]).toBe(80)
  expect(second.index?.array).toEqual(new Uint16Array([0, 1, 2]))
  expect(get(first)).toBeUndefined()
})

test('streaming recycles freed spans, spills onto a new page and releases each buffer once', () => {
  const { get, storage, destroy, writeBuffer } = fixture()
  const first = triangle(), second = triangle(), third = triangle()
  const a = get(first)!, b = get(second)!, c = get(third)!
  expect(c.page).not.toBe(a.page)
  expect(get(triangle())).toBeUndefined()
  first.dispose()
  const replacement = triangle()
  const d = get(replacement)!
  expect(d.page).toBe(b.page)
  expect(d.indices.start).toBe(a.indices.start)
  expect(writeBuffer).toHaveBeenCalledTimes(4)
  second.dispose()
  expect(destroy).not.toHaveBeenCalled()
  replacement.dispose()
  expect(destroy).toHaveBeenCalledOnce()
  storage.dispose()
  third.dispose()
  expect(destroy).toHaveBeenCalledTimes(2)
})

test('partial, rotated and incompatible geometry bypasses batching', () => {
  const { get, world, writeBuffer } = fixture()
  const geometry = triangle()
  geometry.setDrawRange(0, 2)
  expect(get(geometry)).toBeUndefined()
  expect(get(triangle().deleteAttribute('color'))).toBeUndefined()
  world.makeRotationX(.5)
  expect(get(triangle())).toBeUndefined()
  expect(writeBuffer).not.toHaveBeenCalled()
})

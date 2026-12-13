import {
  BufferAttribute, BufferGeometry, DataUtils, Float16BufferAttribute, Float32BufferAttribute, InstancedBufferAttribute,
  InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, IntType, Uint16BufferAttribute,
} from 'three'
import { expect, test, vi } from 'vitest'
import { GeometryViews } from '../src/three/geometry-views.js'

test('WebGPU reads packed vertex attributes at WebGL values without changing the source buffers', () => {
  const source = new BufferGeometry()
  const position = new Float32BufferAttribute([1, 2, 3], 3)
  const normal = new BufferAttribute(new Int8Array([-1, 0, 1]), 3)
  const color = new BufferAttribute(new Uint8Array([0, 128, 255]), 3, true)
  const weight = new BufferAttribute(new Uint8Array([51]), 1, true)
  source.setAttribute('position', position).setAttribute('normal', normal)
  source.setAttribute('color', color).setAttribute('weight', weight)
  source.setIndex([0, 0, 0])

  const cache = new GeometryViews()
  const view = cache.get(source)
  expect(view.getAttribute('position')).toBe(position)
  expect(view.getAttribute('normal').array).toEqual(new Float32Array([-1, 0, 1]))
  expect(view.getAttribute('color').array).toEqual(new Float32Array([0, 128 / 255, 1]))
  expect(view.getAttribute('weight').array).toEqual(new Float32Array([.2]))
  expect(view.index?.array).toEqual(new Uint32Array([0, 0, 0]))
  expect(source.index?.array).toBeInstanceOf(Uint16Array)
  expect(source.getAttribute('normal')).toBe(normal)
  expect(source.getAttribute('color')).toBe(color)
  expect(source.getAttribute('weight')).toBe(weight)
  cache.dispose()
})

test('static meshes share converted attributes and release each view with its owner', () => {
  const cache = new GeometryViews()
  const opacity = new BufferAttribute(new Uint8Array([0, 51, 255]), 1, true)
  const region = () => new BufferGeometry().setAttribute('opacity', opacity)
    .setIndex(new BufferAttribute(new Uint32Array([0, 1, 2]), 1))
  const first = region(), second = region()
  const a = cache.get(first), b = cache.get(second)
  expect(cache.get(first)).toBe(a)
  expect(a.index).toBe(first.index)
  expect(a.getAttribute('opacity')).toBe(b.getAttribute('opacity'))
  const disposeA = vi.spyOn(a, 'dispose'), disposeB = vi.spyOn(b, 'dispose')
  first.dispose()
  expect(disposeA).toHaveBeenCalledOnce()
  expect(disposeB).not.toHaveBeenCalled()
  expect(cache.get(second)).toBe(b)
  expect(cache.get(first)).not.toBe(a)
  cache.dispose()
  second.dispose()
  expect(disposeA).toHaveBeenCalledOnce()
  expect(disposeB).toHaveBeenCalledOnce()
})

test('instance counts and draw ranges stay live while the same vertex buffers are reused', () => {
  const cache = new GeometryViews()
  const source = new InstancedBufferGeometry()
  const roots = new InterleavedBufferAttribute(new InstancedInterleavedBuffer(new Float32Array(14), 7), 3, 0)
  source.setAttribute('offset', roots).setIndex([0, 1, 2])
  source.instanceCount = 2
  const view = cache.get(source)
  expect(view).toBeInstanceOf(InstancedBufferGeometry)
  expect(view.getAttribute('offset')).toBe(roots)
  expect(view).toHaveProperty('instanceCount', 2)
  source.instanceCount = 1
  source.setDrawRange(0, 3)
  expect(cache.get(source)).toBe(view)
  expect(view).toHaveProperty('instanceCount', 1)
  expect(view.drawRange).toEqual({ start: 0, count: 3 })
  cache.dispose()
})

test('skinned models retain joint indices, morph targets and material groups', () => {
  const cache = new GeometryViews()
  const source = new BufferGeometry().setAttribute('skinIndex', new Uint16BufferAttribute([1, 2, 3, 4], 4))
  source.morphTargetsRelative = true
  source.morphAttributes.position = [new Float32BufferAttribute([0, .2, 0], 3)]
  source.addGroup(0, 3, 1)
  const view = cache.get(source)
  expect(view.getAttribute('skinIndex').array).toEqual(new Uint32Array([1, 2, 3, 4]))
  expect(source.getAttribute('skinIndex').array).toBeInstanceOf(Uint16Array)
  expect(view.morphTargetsRelative).toBe(true)
  expect(view.morphAttributes.position).toBe(source.morphAttributes.position)
  expect(view.groups).toEqual(source.groups)
  cache.dispose()
})

test('a custom layout shares floats and interleaves only the requested vertex attributes', () => {
  const source = new BufferGeometry()
  const position = new Float32BufferAttribute([0, 0, 0, 0, 1, 0], 3)
  source.setAttribute('position', position)
  source.setAttribute('uv', new Float32BufferAttribute([1, 0, 1, 1], 2))
  source.setAttribute('normal', new BufferAttribute(new Int8Array([-1, 0, 0, 0, 1, 0]), 3))
  source.setAttribute('opacity', new BufferAttribute(new Uint8Array([255, 51]), 1, true))
  const layout = vi.fn(() => ({ share: ['position'], interleave: ['normal', 'opacity'] }))
  const cache = new GeometryViews(layout)
  const view = cache.get(source)
  expect(cache.get(source)).toBe(view)
  expect(layout).toHaveBeenCalledOnce()
  expect(view.getAttribute('position')).toBe(position)
  expect(view.hasAttribute('uv')).toBe(false)
  const normal = view.getAttribute('normal') as InterleavedBufferAttribute
  const opacity = view.getAttribute('opacity') as InterleavedBufferAttribute
  expect(normal.data).toBe(opacity.data)
  expect(normal.data.array).toEqual(new Float32Array([-1, 0, 0, 1, 0, 1, 0, .2]))
  expect(opacity.offset).toBe(3)
  cache.dispose()
})

test('packed instance attributes retain their step and interleaved source offset', () => {
  const source = new InstancedBufferGeometry()
  const data = new InstancedInterleavedBuffer(new Uint8Array([1, 0, 2, 255]), 2, 3)
  source.setAttribute('opacity', new InterleavedBufferAttribute(data, 1, 1, true))
  source.setAttribute('variant', new InstancedBufferAttribute(new Uint8Array([7, 8]), 1, false, 2))
  const cache = new GeometryViews()
  const { opacity, variant } = cache.get(source).attributes
  expect(opacity).toBeInstanceOf(InstancedBufferAttribute)
  expect(opacity).toHaveProperty('meshPerAttribute', 3)
  expect(opacity.array).toEqual(new Float32Array([0, 1]))
  expect(variant).toHaveProperty('meshPerAttribute', 2)
  expect(variant.array).toEqual(new Float32Array([7, 8]))
  cache.dispose()
})

test('integer and float uses of the same packed data keep separate cached types', () => {
  const source = new BufferGeometry()
  const data = new Uint16BufferAttribute([0, 1, 2], 1)
  source.setAttribute('value', data).setIndex(data)
  source.setAttribute('half', new Float16BufferAttribute([DataUtils.toHalfFloat(.5)], 1))
  const cache = new GeometryViews()
  const view = cache.get(source)
  expect(view.attributes.value.array).toBeInstanceOf(Float32Array)
  expect(view.index!.array).toBeInstanceOf(Uint32Array)
  expect(view.attributes.half.getX(0)).toBe(.5)
  cache.dispose()
})

test('integer IDs stay exact beyond float precision and signed attributes keep their sign', () => {
  const source = new BufferGeometry()
  const ids = new BufferAttribute(new Uint32Array([16_777_217, 4_294_967_295]), 1)
  const offsets = new BufferAttribute(new Int16Array([-20, 17]), 1)
  ids.gpuType = offsets.gpuType = IntType
  source.setAttribute('id', ids).setAttribute('offset', offsets)
  const cache = new GeometryViews()
  const { id, offset } = cache.get(source).attributes
  expect(id).toBe(ids)
  expect(offset.array).toEqual(new Int32Array([-20, 17]))
  expect(offset).toHaveProperty('gpuType', IntType)
  cache.dispose()
})

test('invalid layouts fail before installing the source disposal listener', () => {
  const source = new BufferGeometry()
  source.setAttribute('position', new Float32BufferAttribute([0, 0, 0], 3))
  source.setAttribute('short', new BufferAttribute(new Uint8Array(0), 1))
  source.setAttribute('instance', new InstancedBufferAttribute(new Uint8Array(1), 1))
  const subscribe = vi.spyOn(source, 'addEventListener')
  for (const name of ['short', 'instance', 'missing']) {
    const cache = new GeometryViews(() => ({ share: [], interleave: [name] }))
    expect(() => cache.get(source)).toThrow(RangeError)
  }
  expect(() => new GeometryViews(() => ({ share: ['short'], interleave: [] })).get(source)).toThrow(RangeError)
  expect(subscribe).not.toHaveBeenCalled()
})

import { expect, test } from 'vitest'
import { BufferAttribute, Mesh, MeshBasicMaterial } from 'three'
import { regionGroup } from '../src/three/regions.js'

const attributes = { position: new BufferAttribute(Float32Array.of(0, 2, 0, 0, 2, 1, 1, 2, 0, 1, 2, 1), 3) }
const indices = Uint32Array.of(0, 1, 2, 1, 3, 2)
const region = { start: 0, end: 3, minX: 0, maxX: 1, minY: 2, maxY: 2, minZ: 0, maxZ: 1 }

test('share vertex and index storage, keeping independent padded bounds and caller-owned material', () => {
  const regions = [region, { ...region, start: 3, end: 6 }]
  const material = new MeshBasicMaterial()
  const group = regionGroup({ indices, regions }, attributes, material, 3)
  const [a, b] = group.children as Mesh[]
  expect(a.geometry.getAttribute('position')).toBe(attributes.position)
  expect(b.geometry.getAttribute('position')).toBe(attributes.position)
  expect(b.geometry.getIndex()!.array.buffer).toBe(indices.buffer)
  expect([...b.geometry.getIndex()!.array]).toEqual([1, 3, 2])
  expect(a.geometry.boundingBox!.min.toArray()).toEqual([0, -1, 0])
  expect(b.geometry.boundingSphere!.center.toArray()).toEqual([.5, .5, .5])
  expect(a.geometry.boundingBox).not.toBe(b.geometry.boundingBox)
  expect(a.material).toBe(material)
  for (const mesh of [a, b]) mesh.geometry.dispose()
  material.dispose()
})

test('reject truncated draw ranges, reversed bounds and mismatched vertex streams', () => {
  const material = new MeshBasicMaterial()
  const group = (entry: typeof region) => regionGroup({ indices, regions: [entry] }, attributes, material)
  expect(() => group({ ...region, end: 9 })).toThrow(RangeError)
  expect(() => group({ ...region, end: 2 })).toThrow(RangeError)
  expect(() => group({ ...region, minX: 5 })).toThrow(RangeError)
  const color = new BufferAttribute(new Uint8Array(6), 3)
  expect(() => regionGroup({ indices, regions: [region] }, { ...attributes, color }, material)).toThrow(RangeError)
  material.dispose()
})

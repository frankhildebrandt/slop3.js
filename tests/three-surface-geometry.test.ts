import { expect, test } from 'vitest'
import { SurfaceGeometry } from '../src/three/surface-geometry.js'
import { cubeFaces, SurfaceBuffer } from '../src/voxel/surfaces.js'

test('packed faces share all five arrays and normalize only the color bytes', () => {
  const buffer = new SurfaceBuffer(cubeFaces)
  buffer.face([0, 0, 0], [[0, 0, 0], [0, 1, 0], [1, 0, 0]], [0, 0, -1], 0, .5)
  const surface = buffer.pack()!
  const geometry = new SurfaceGeometry(surface)
  const { position, normal, color, uv } = geometry.attributes
  expect(position.array).toBe(surface.positions)
  expect(normal.array).toBe(surface.normals)
  expect(color.array).toBe(surface.colors)
  expect(uv.array).toBe(surface.uv)
  expect(geometry.index!.array).toBe(surface.indices)
  expect([position.itemSize, normal.itemSize, color.itemSize, uv.itemSize, geometry.index!.itemSize]).toEqual([3, 3, 3, 2, 1])
  expect(normal.getZ(0)).toBe(-1)
  expect(color.getX(0)).toBeCloseTo(128 / 255)
})

test('a translated cuboid uses its local box and enclosing sphere', () => {
  const buffer = new SurfaceBuffer(cubeFaces)
  buffer.cuboid(-3, 1, 4, [[0, 0, 0], [2, 4, 4]], () => 0)
  const geometry = new SurfaceGeometry(buffer.pack()!)
  expect(geometry.index!.count).toBe(36)
  expect(geometry.boundingBox!.min.toArray()).toEqual([-3, 1, 4])
  expect(geometry.boundingBox!.max.toArray()).toEqual([-1, 5, 8])
  expect(geometry.boundingSphere!.center.toArray()).toEqual([-2, 3, 6])
  expect(geometry.boundingSphere!.radius).toBe(3)
})

test('Three.js can clone the geometry without sharing the original arrays', () => {
  const buffer = new SurfaceBuffer(cubeFaces)
  buffer.cuboid(0, 0, 0, [[0, 0, 0], [1, 1, 1]], () => 0)
  const source = new SurfaceGeometry(buffer.pack()!)
  const clone = source.clone()
  expect(clone).toBeInstanceOf(SurfaceGeometry)
  expect(clone.attributes.position.array).toEqual(source.attributes.position.array)
  expect(clone.attributes.position.array).not.toBe(source.attributes.position.array)
  expect(clone.boundingBox).toEqual(source.boundingBox)
})

import { expect, test } from 'vitest'
import { Object3D } from 'three'
import { VolumeBox } from '../src/three/volume-box.js'

test('align a two-unit proxy mesh and its live shader bounds along a cloud street', () => {
  const volume = new VolumeBox()
  const mesh = new Object3D()
  const { center, axis, halfSize } = volume
  volume.place(mesh, 7, 8, 20, 6, 30, 4, { east: 0, south: -1 })
  expect(center.toArray()).toEqual([7, 23, 8])
  expect(halfSize.toArray()).toEqual([30, 3, 4])
  expect(axis.toArray()).toEqual([0, -1])
  expect(mesh.rotation.y).toBeCloseTo(Math.PI / 2)
  expect(mesh.scale).toEqual(halfSize)
  expect(mesh.position).toEqual(center)
  volume.place(mesh, -1, -3, 0, 2, 3, 5)
  expect(axis.toArray()).toEqual([1, 0])
  expect(center.toArray()).toEqual([-1, 1, -3])
  expect(halfSize.toArray()).toEqual([3, 1, 5])
  expect(mesh.rotation.y).toBe(0)
})

test('reject a collapsed box before touching the mesh', () => {
  const volume = new VolumeBox()
  const mesh = new Object3D()
  expect(() => volume.place(mesh, 0, 0, 2, 0, 1, 1)).toThrow(RangeError)
  expect(mesh.scale.toArray()).toEqual([1, 1, 1])
})

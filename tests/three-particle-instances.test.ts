import { BoxGeometry, Color, InstancedMesh, Matrix4, MeshBasicMaterial, Vector3 } from 'three'
import { expect, test } from 'vitest'
import { ParticleInstances } from '../src/three/particle-instances.js'

test('upload position, rotation, fading scale and tint for the active range', () => {
  const mesh = new InstancedMesh(new BoxGeometry(), new MeshBasicMaterial(), 2)
  const batch = new ParticleInstances(mesh, { spinOffset: .25, shrinkRate: 2 })
  const red = { position: [1, 2, 3], axis: [0, 0, Math.PI / 2], age: .75, lifetime: 1, size: 4, color: new Color('red') } as const
  expect(mesh.count).toBe(0)
  batch.update([red])
  expect(mesh.count).toBe(1)
  const matrix = new Matrix4(), color = new Color()
  mesh.getMatrixAt(0, matrix)
  mesh.getColorAt(0, color)
  expect(color.getHex()).toBe(0xff0000)
  expect(new Vector3(1, 0, 0).applyMatrix4(matrix).distanceTo(new Vector3(1, 4, 3))).toBeLessThan(1e-6)
  batch.update([])
  expect(mesh.count).toBe(0)
  mesh.dispose()
  mesh.geometry.dispose()
  mesh.material.dispose()
})

test('reuse invalidates bounds and a rejected overflow leaves the visible batch intact', () => {
  const mesh = new InstancedMesh(new BoxGeometry(), new MeshBasicMaterial(), 1)
  const batch = new ParticleInstances(mesh)
  const dot = { position: [1, 0, 0], axis: [0, 0, 0], age: 0, lifetime: 1, size: 1, color: new Color() } as const
  batch.update([dot])
  mesh.computeBoundingSphere()
  mesh.computeBoundingBox()
  batch.update([{ ...dot, position: [20, 0, 0] }])
  expect(mesh.boundingSphere).toBeNull()
  expect(mesh.boundingBox).toBeNull()
  expect(() => batch.update([dot, dot])).toThrow(RangeError)
  expect(mesh.count).toBe(1)
  mesh.computeBoundingSphere()
  expect(mesh.boundingSphere!.center.x).toBe(20)
  mesh.dispose()
  mesh.geometry.dispose()
  mesh.material.dispose()
})

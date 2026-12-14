import { BoxGeometry, Color, Matrix4, MeshBasicMaterial, Vector3 } from 'three'
import { expect, test } from 'vitest'
import { treeInstances } from '../src/three/trees.js'

test('anchor the trunk at ground level and move the crown without rotating the root', () => {
  const model = new BoxGeometry(), material = new MeshBasicMaterial()
  const mesh = treeInstances(model, material, Float32Array.of(10, -2, 3, 8, .5, .75, 3, -1), { rootDepth: 2, hub: .75 })
  expect(mesh.geometry).toBe(model)
  expect(mesh.material).toBe(material)
  const matrix = new Matrix4(), color = new Color()
  mesh.getMatrixAt(0, matrix)
  mesh.getColorAt(0, color)
  expect(new Vector3(0, .25, 0).applyMatrix4(matrix).toArray()).toEqual([10, 0, 3])
  expect(new Vector3(0, .75, 0).applyMatrix4(matrix).toArray()).toEqual([13, 4, 2])
  expect(color.toArray()).toEqual([.75, .75, .75])
  expect(mesh.boundingSphere!.radius).toBeGreaterThan(0)
  mesh.dispose()
  expect(model.getAttribute('position').count).toBe(24)
  model.dispose()
  material.dispose()
})

test('reject a partial row and a crown no higher than the buried root', () => {
  const model = new BoxGeometry(), material = new MeshBasicMaterial()
  const build = (data: Float32Array) => treeInstances(model, material, data, { rootDepth: 2, hub: .5 })
  expect(() => build(new Float32Array(7))).toThrow(RangeError)
  expect(() => build(Float32Array.of(0, 0, 0, 4, 1, 1, 1, 1))).toThrow(RangeError)
  expect(() => build(Float32Array.of(0, 0, 0, 6, 1, 1, NaN, 0))).toThrow(RangeError)
  const empty = build(new Float32Array())
  expect(empty.count).toBe(0)
  expect(empty.boundingSphere!.isEmpty()).toBe(true)
  empty.dispose()
  model.dispose()
  material.dispose()
})

test('keep the outer corners of a strongly leaning unit model within the culling sphere', () => {
  const model = new BoxGeometry(1, 1, .1).translate(0, .5, 0), material = new MeshBasicMaterial()
  const mesh = treeInstances(model, material, Float32Array.of(0, 0, 0, 1, 1, 1, 1, 0), { rootDepth: 0, hub: 1 })
  const matrix = new Matrix4()
  mesh.getMatrixAt(0, matrix)
  const vertices = model.getAttribute('position')
  for (let i = 0; i < vertices.count; i++) {
    const corner = new Vector3().fromBufferAttribute(vertices, i).applyMatrix4(matrix)
    expect(mesh.boundingSphere!.distanceToPoint(corner)).toBeLessThanOrEqual(1e-7)
  }
  mesh.dispose()
  model.dispose()
  material.dispose()
})

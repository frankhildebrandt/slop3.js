import { Box3, BoxGeometry, Frustum, Mesh, OrthographicCamera, Vector3, WebGPUCoordinateSystem } from 'three'
import { afterEach, expect, test, vi } from 'vitest'
import { BoxCulling } from '../src/three/box-culling.js'

afterEach(() => { vi.restoreAllMocks() })

function fixture() {
  const camera = new OrthographicCamera(-1, 1, 1, -1, .1, 50)
  camera.coordinateSystem = WebGPUCoordinateSystem
  camera.updateProjectionMatrix()
  const geometry = new BoxGeometry(16, .25, 16)
  geometry.computeBoundingBox()
  const mesh = new Mesh(geometry)
  mesh.position.set(0, 2, -12)
  mesh.updateMatrixWorld()
  return { camera, geometry, mesh, culling: new BoxCulling() }
}

test('an overlapping sphere can hide a flat box outside the view until the next camera pass', () => {
  const { camera, geometry, mesh, culling } = fixture()
  const frustum = new Frustum().setFromProjectionMatrix(camera.projectionMatrix, camera.coordinateSystem)
  expect(frustum.intersectsObject(mesh)).toBe(true)
  expect(culling.visible(mesh, geometry, camera, 1)).toBe(false)
  camera.position.y = 1.1
  camera.updateMatrixWorld()
  expect(culling.visible(mesh, geometry, camera, 2)).toBe(true)
  expect(geometry.boundingBox!.min.y).toBe(-.125)
})

test('switching cameras invalidates the frustum even with the same pass number', () => {
  const { camera, geometry, mesh, culling } = fixture()
  const second = camera.clone()
  second.position.y = 2
  second.updateMatrixWorld()
  expect(culling.visible(mesh, geometry, camera, 0)).toBe(false)
  expect(culling.visible(mesh, geometry, second, 0)).toBe(true)
  expect(culling.visible(mesh, geometry, camera, 0)).toBe(false)
})

test('the WebGPU near plane rejects a box behind the eye but missing bounds keep the object visible', () => {
  const { camera, mesh, culling } = fixture()
  const box = { boundingBox: new Box3(new Vector3(0, -2, 13), new Vector3(.1, -1.9, 14)) }
  expect(culling.visible(mesh, box, camera, 1)).toBe(false)
  expect(culling.visible(mesh, { boundingBox: null }, camera, 1)).toBe(true)
})

test('a changed transform, replaced geometry or new local box takes effect within the same pass', () => {
  const { camera, geometry, mesh, culling } = fixture()
  expect(culling.visible(mesh, geometry, camera, 1)).toBe(false)
  mesh.rotation.z = Math.PI / 2
  mesh.updateMatrixWorld()
  expect(culling.visible(mesh, geometry, camera, 1)).toBe(true)
  const replacement = new BoxGeometry(1, 1, 1)
  replacement.computeBoundingBox()
  expect(culling.visible(mesh, replacement, camera, 1)).toBe(false)
  replacement.boundingBox = replacement.boundingBox!.clone().translate(new Vector3(-2, 0, 0))
  expect(culling.visible(mesh, replacement, camera, 1)).toBe(true)
})

test('the frustum is computed once per pass and unchanged boxes survive a pass change', () => {
  const { camera, geometry, mesh, culling } = fixture()
  const planes = vi.spyOn(Frustum.prototype, 'setFromProjectionMatrix')
  const transform = vi.spyOn(Box3.prototype, 'applyMatrix4')
  culling.visible(mesh, geometry, camera, 1)
  culling.visible(mesh, geometry, camera, 1)
  expect(planes).toHaveBeenCalledTimes(1)
  culling.visible(mesh, geometry, camera, 2)
  expect(planes).toHaveBeenCalledTimes(2)
  expect(transform).toHaveBeenCalledTimes(1)
})

import { Matrix4, PerspectiveCamera, Vector3, WebGPUCoordinateSystem } from 'three'
import { expect, test } from 'vitest'
import { CameraHistory, halton, jitterProjection } from '../src/three/temporal-camera.js'

test('starts with a centered horizontal sample and repeats the subpixel pattern after eight frames', () => {
  const camera = new PerspectiveCamera(75, 2, .1, 100)
  const original = camera.projectionMatrix.clone()
  jitterProjection(camera, 800, 400, 0)
  const first = camera.projectionMatrix.clone()
  expect(first.elements[8]).toBe(0)
  expect(first.elements[9]).toBeCloseTo(-1 / 1200, 14)
  const projected = new Vector3(.31, -.7, -3).applyMatrix4(first).applyMatrix4(camera.projectionMatrixInverse)
  expect(projected.distanceTo(new Vector3(.31, -.7, -3))).toBeLessThan(1e-12)
  camera.updateProjectionMatrix()
  expect(camera.projectionMatrix).toEqual(original)
  jitterProjection(camera, 800, 400, 1)
  expect(camera.projectionMatrix.elements[8]).toBeCloseTo(-1 / 1600, 14)
  camera.updateProjectionMatrix()
  jitterProjection(camera, 800, 400, 8)
  expect(camera.projectionMatrix).toEqual(first)
})

test('rejects malformed sequences and empty targets before modifying the camera', () => {
  const camera = new PerspectiveCamera()
  const before = camera.projectionMatrix.clone()
  expect(() => halton(-1, 2)).toThrow(RangeError)
  expect(() => halton(0, 1)).toThrow(RangeError)
  expect(() => jitterProjection(camera, 0, 200, 0)).toThrow(RangeError)
  expect(() => jitterProjection(camera, 100, 200, 1, 0)).toThrow(RangeError)
  expect(camera.projectionMatrix).toEqual(before)
})

test.each(['webgl', 'webgpu'])('reprojects the current clip coordinates into the previous %s view and forgets cuts', backend => {
  const camera = new PerspectiveCamera(66, 16 / 9, .5, 300)
  if (backend === 'webgpu') camera.coordinateSystem = WebGPUCoordinateSystem
  camera.updateProjectionMatrix()
  camera.position.set(1, 2, 5)
  camera.lookAt(0, 0, -2)
  camera.updateMatrixWorld()
  const history = new CameraHistory()
  const previous = history.previousViewProjection
  const point = new Vector3(-2, 1, -11)
  const expected = point.clone().project(camera)
  expect(history.update(camera)).toBe(false)
  camera.position.set(3, 2, 1)
  camera.lookAt(1, 1, -4)
  camera.updateMatrixWorld()
  jitterProjection(camera, 1920, 1080, 3)
  const transform = new Matrix4()
  expect(history.update(camera, transform)).toBe(true)
  expect(history.previousViewProjection).toBe(previous)
  expect(point.clone().applyMatrix4(previous).distanceTo(expected)).toBeLessThan(1e-12)
  expect(point.clone().project(camera).applyMatrix4(transform).distanceTo(expected)).toBeLessThan(1e-12)
  history.reset()
  expect(history.update(camera, transform)).toBe(false)
  expect(history.update(camera, transform)).toBe(true)
})

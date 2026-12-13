import { Matrix4, Object3D, PerspectiveCamera, Plane, Vector3, WebGPUCoordinateSystem } from 'three'
import { expect, test } from 'vitest'
import { PlanarReflection } from '../src/three/planar-reflection.js'

test('reflects a rolled camera across a raised plane and keeps the source and the mirror layers independent', () => {
  const source = new PerspectiveCamera(68, 16 / 9, .1, 300)
  source.position.set(2, 7, 3)
  source.lookAt(0, 2, -10)
  source.rotateZ(.31)
  source.layers.enable(3)
  source.updateMatrixWorld()
  const original = source.matrixWorld.clone()
  const reflection = new PlanarReflection(new Plane(new Vector3(0, 1, 0), -2))
  const mirror = reflection.update(source)
  expect(mirror.position.toArray()).toEqual([2, -3, 3])
  expect(mirror.layers.mask).toBe(1)
  expect(mirror.projectionMatrix).toEqual(source.projectionMatrix)
  const a = new Vector3(2, 2, -7)
  const seen = a.clone().project(source)
  const reflected = a.clone().project(mirror)
  expect(reflected.x).toBeCloseTo(-seen.x, 12)
  expect(reflected.y).toBeCloseTo(seen.y, 12)
  expect(source.matrixWorld).toEqual(original)
  expect(source.layers.mask).toBe(9)
  mirror.layers.set(2)
  expect(reflection.update(source)).toBe(mirror)
  expect(mirror.layers.mask).toBe(4)
})

test('clips a vertical mirror at WebGPU depth zero even for a parented camera', () => {
  const rig = new Object3D()
  rig.position.set(4, 1, 0)
  rig.rotateY(Math.PI / 2)
  const source = new PerspectiveCamera(65, 1, .1, 90)
  source.position.z = 2
  rig.add(source)
  const reflection = new PlanarReflection(new Plane(new Vector3(1, 0, 0), -1))
  const mirror = reflection.update(source)
  expect(mirror.position.x).toBeCloseTo(-4)
  expect(reflection.clipWebGPU()).toBe(true)
  expect(mirror.coordinateSystem).toBe(WebGPUCoordinateSystem)
  expect(new Vector3(1, 1, 0).project(mirror).z).toBeCloseTo(0, 10)
  expect(new Vector3(.8, 1, 0).project(mirror).z).toBeLessThan(0)
  expect(new Vector3(1.2, 1, 0).project(mirror).z).toBeGreaterThan(0)
  expect(new Vector3(86, 1, 0).project(mirror).z).toBeCloseTo(1, 10)
  const identity = new Matrix4().multiplyMatrices(mirror.projectionMatrix, mirror.projectionMatrixInverse)
  identity.elements.forEach((v, i) => expect(v).toBeCloseTo(i % 5 === 0 ? 1 : 0, 10))
  expect(reflection.clipWebGPU(.01)).toBe(true)
  expect(new Vector3(.99, 1, 0).project(mirror).z).toBeCloseTo(0, 10)
})

test('skips an oblique pass whose far corners are all behind the plane', () => {
  const source = new PerspectiveCamera(60, 1, .1, 3)
  source.position.set(0, 10, 0)
  source.lookAt(0, 0, -1)
  const reflection = new PlanarReflection(new Plane(new Vector3(0, 1, 0), 0))
  reflection.update(source)
  expect(reflection.clipWebGPU()).toBe(false)
})

test('reads only optical state from a camera carrying a circular application reference and a manual pose', () => {
  const source = new PerspectiveCamera(46, 1.5, .2, 80)
  source.userData.rig = source
  source.matrixAutoUpdate = false
  source.matrix.makeTranslation(3, 5, -2)
  source.setViewOffset(900, 600, 0, 0, 450, 600)
  const reflection = new PlanarReflection(new Plane(new Vector3(0, 1, 0), 0))
  const mirror = reflection.update(source)
  expect(mirror.matrixWorld.elements.slice(12, 15)).toEqual([3, -5, -2])
  expect(mirror.userData).toEqual({})
  expect(mirror.projectionMatrix).toEqual(source.projectionMatrix)
  mirror.clearViewOffset()
  expect(source.view?.enabled).toBe(true)
})

test('skips a mirror on the back side or through the eye before it can produce a singular projection', () => {
  const source = new PerspectiveCamera(60, 1, .1, 90)
  const reflection = new PlanarReflection(new Plane(new Vector3(0, 1, 0), 0))
  for (const height of [-1, 0, .01]) {
    source.position.y = height
    const mirror = reflection.update(source)
    expect(reflection.clipWebGPU(.01)).toBe(false)
    expect(mirror.projectionMatrix.determinant()).not.toBe(0)
  }
})

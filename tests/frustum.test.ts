import { Box3, Frustum, Matrix4, OrthographicCamera, PerspectiveCamera, Vector3, WebGPUCoordinateSystem } from 'three'
import { expect, test } from 'vitest'
import { Frustum as NativeFrustum, type Bounds } from '../src/frustum.js'

const cube: Bounds = [[0, 0, 0], [16, 16, 16]]
const roof: Bounds = [[-.25, 7.7, -.5], [16.25, 8.2, 17]]
const point: Bounds = [[0, 0, 0], [0, 0, 0]]

function cameraFor(pass: string) {
  const camera = pass === 'shadow' ? new OrthographicCamera(-82, 74, 87, -73, 1, 192) :
    new PerspectiveCamera(68, 16 / 9, .25, 160)
  camera.coordinateSystem = WebGPUCoordinateSystem
  camera.updateProjectionMatrix()
  camera.position.set(-44.4, 61, 36.75)
  camera.lookAt(12.1, 34, -32)
  if (pass === 'mirror') {
    camera.position.set(-18, 20, 14)
    camera.rotation.set(0, 0, 0)
    const p = camera.projectionMatrix.elements
    p[6] = .5
    p[10] = 0
    p[14] = -5
  }
  camera.updateMatrixWorld()
  return camera
}

test.each(['main', 'mirror', 'shadow'])('the native %s pass culls the same translated bounds as Three', pass => {
  const camera = cameraFor(pass)
  const { projectionMatrix, matrixWorldInverse } = camera
  const clip = new Matrix4().multiplyMatrices(projectionMatrix, matrixWorldInverse)
  const reference = new Frustum().setFromProjectionMatrix(clip, WebGPUCoordinateSystem)
  const native = new NativeFrustum()
  native.update(projectionMatrix.elements, matrixWorldInverse.elements)
  const expected: boolean[] = [], actual: boolean[] = []
  for (let x = -160; x <= 160; x += 16) for (let z = -160; z <= 160; z += 16) {
    for (let y = -32; y <= 112; y += 16) for (const bounds of [cube, roof]) {
      const box = new Box3(new Vector3(...bounds[0]), new Vector3(...bounds[1])).translate(new Vector3(x, y, z))
      expected.push(reference.intersectsBox(box))
      actual.push(native.intersects(bounds, x, y, z))
    }
  }
  expect(expected).toContain(true)
  expect(expected).toContain(false)
  expect(actual).toEqual(expected)
})

test('changing cameras replaces the near plane, including the oblique water cut and geometry behind the eye', () => {
  const native = new NativeFrustum()
  const perspective = new PerspectiveCamera(60, 1, 1, 20)
  perspective.coordinateSystem = WebGPUCoordinateSystem
  perspective.updateProjectionMatrix()
  native.update(perspective.projectionMatrix.elements, perspective.matrixWorldInverse.elements)
  expect(native.intersects(point, 0, 0, -1)).toBe(true)
  expect(native.intersects(point, 0, 0, -.75)).toBe(false)
  expect(native.intersects(point, 0, 0, -21)).toBe(false)
  expect(native.intersects(cube, -8, -8, 1)).toBe(false)
  expect(native.intersects(cube, -8, -8, -4)).toBe(true)
  const mirror = cameraFor('mirror')
  native.update(mirror.projectionMatrix.elements, mirror.matrixWorldInverse.elements)
  expect(native.intersects(point, -18, 30, -40)).toBe(true)
  expect(native.intersects(point, -18, 29.99, -40)).toBe(false)
  expect(native.intersects(cube, -24, 24, -40)).toBe(true)
  expect(native.intersects(cube, -24, 24, 20)).toBe(false)
})

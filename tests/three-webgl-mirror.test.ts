import { expect, test } from 'vitest'
import { WebGLMirror } from '../src/three/webgl-mirror.js'

import { Object3D, PerspectiveCamera, Plane, Scene, Vector3, type WebGLRenderer } from 'three'

test('return the sky, clip planes and framebuffer after a failed reflected draw', () => {
  const mirror = new WebGLMirror(new Plane(new Vector3(0, 1, 0), 0), { moving: 0, still: 1, maxWait: 2 })
  let target: unknown = 'world'
  const original = [new Plane()]
  const renderer = {
    getRenderTarget: () => target,
    setRenderTarget(next: unknown) { target = next },
    clippingPlanes: original,
    render() { throw Error('lost') },
  }
  const sky = new Object3D()
  sky.position.set(1, 4, 8)
  const draw = () => mirror.capture(renderer as unknown as WebGLRenderer, new Scene(), new PerspectiveCamera(), sky, 0, true)
  expect(draw()).toBeNull()
  mirror.setSize(300, 180)
  expect(draw).toThrow('lost')
  expect(sky.position.toArray()).toEqual([1, 4, 8])
  expect(target).toBe('world')
  expect(renderer.clippingPlanes).toBe(original)
  mirror.dispose()
  expect(draw()).toBeNull()
})

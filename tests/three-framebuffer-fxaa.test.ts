import { expect, test } from 'vitest'
import { ImageAntialiasing } from '../src/three/framebuffer-fxaa.js'

import type { WebGLRenderer } from 'three'

test('resize, release and restore renderer statistics even after a failed draw', () => {
  const edge = new ImageAntialiasing()
  edge.resize(true, 400, 200)
  const frame = edge.quad.material.uniforms.tDiffuse.value
  let freed = 0
  frame.addEventListener('dispose', () => { freed++ })
  edge.resize(true, 400, 200)
  expect(freed).toBe(0)
  const renderer = { info: { autoReset: true }, copyFramebufferToTexture() {}, render() { throw Error('lost') } }
  expect(() => edge.apply(renderer as unknown as WebGLRenderer)).toThrow('lost')
  expect(renderer.info.autoReset).toBe(true)
  edge.resize(true, 320, 180)
  expect(freed).toBe(1)
  edge.dispose()
  expect(edge.active).toBe(false)
})

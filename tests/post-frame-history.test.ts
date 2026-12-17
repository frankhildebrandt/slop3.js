import { expect, test } from 'vitest'
import { FrameHistory } from '../src/post/frame-history.js'
import { postFrame } from './post-fixture.js'

test('keep half-resolution color and distance for screen-space reflections', () => {
  const { gl, input, draws, view, camera } = postFrame()
  const pass = new FrameHistory(view)
  pass.setSize(128, 64)
  pass.capture(gl, input.texture, camera)
  pass.prepare(true, camera)
  expect(draws.map(draw => draw.name)).toEqual(['frame history'])
  expect(pass.uniforms.reflectionActive.value).toBe(1)
  expect(draws[0].target?.width).toBe(64)
  expect(draws[0].target?.texture).toBe(pass.uniforms.reflectionHistory.value)
  pass.suspend()
  expect(pass.uniforms.reflectionActive.value).toBe(0)
  pass.dispose()
})

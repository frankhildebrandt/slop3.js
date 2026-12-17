import { expect, test } from 'vitest'
import { AutoExposure } from '../src/post/auto-exposure.js'
import { postFrame } from './post-fixture.js'

test('meter hdr luminance and adapt exposure on the gpu', () => {
  const { gl, input, draws } = postFrame()
  const pass = new AutoExposure()
  pass.update(gl, input.texture, 1)
  expect(draws.map(draw => draw.name)).toEqual(['luminance', 'exposure adaptation'])
  expect(draws.at(-1)?.target?.texture).toBe(pass.texture)
  expect(draws[1].target?.width).toBe(1)
  pass.dispose()
})

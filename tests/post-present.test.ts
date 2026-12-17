import { expect, test } from 'vitest'
import { Present } from '../src/post/present.js'

import { postFrame } from './post-fixture.js'

test('sharpen display color and apply time-varying film grain on the canvas', () => {
  const { gl, input, draws } = postFrame()
  const pass = new Present()
  pass.render(gl, input.texture, 'light', .8 > .5, 1)
  expect(draws.map(draw => draw.name)).toEqual(['present'])
  expect(draws[0].target).toBeNull()
  expect(draws[0].material.uniforms.texel.value.toArray()).toEqual([1 / 128, 1 / 64])
  pass.dispose()
})

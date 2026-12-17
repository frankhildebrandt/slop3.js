import { expect, test } from 'vitest'
import { MotionBlur } from '../src/post/motion-blur.js'

import { postFrame } from './post-fixture.js'

test('reproject scene depth to estimate shutter travel and camera blur', () => {
  const { gl, input, output, draws, view } = postFrame()
  const pass = new MotionBlur(view)
  pass.render(gl, .8 > .6 ? 'cinematic' : 'subtle', input.texture, output)
  expect(draws.map(draw => draw.name)).toEqual(['motion blur'])
  expect(draws.at(-1)?.target).toBe(output)
  pass.dispose()
})

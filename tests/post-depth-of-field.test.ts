import { expect, test } from 'vitest'
import { DepthOfField } from '../src/post/depth-of-field.js'

import { postFrame } from './post-fixture.js'

test('focus on the center of the image and blur distant or near surfaces', () => {
  const { gl, input, output, draws, view } = postFrame()
  const pass = new DepthOfField(view)
  pass.configure(1)
  pass.render(gl, .8 > .6 ? 'cinematic' : 'subtle', input.texture, output, 1)
  expect(draws.map(draw => draw.name)).toEqual(['autofocus', 'depth of field'])
  expect(draws.at(-1)?.target).toBe(output)
  pass.dispose()
})

import { expect, test } from 'vitest'
import { EdgeSmoothing } from '../src/post/edge-smoothing.js'

import { postFrame } from './post-fixture.js'

test('smooth a rendered display buffer using either fxaa or smaa', () => {
  const { gl, input, output, draws } = postFrame()
  const pass = new EdgeSmoothing()
  pass.setSize(input.width, input.height, false)
  pass.render(gl, 'fxaa', input, output)
  expect(draws.map(draw => draw.name)).toEqual(['FXAA'])
  expect(draws.at(-1)?.target).toBe(output)
  pass.dispose()
})

import { expect, test } from 'vitest'
import { HeatHaze } from '../src/post/heat-haze.js'

import { postFrame } from './post-fixture.js'

test('refract the scene above hot highlights at the sampled depth', () => {
  const { gl, input, output, draws, view } = postFrame()
  const pass = new HeatHaze(view)
  pass.render(gl, input.texture, output, 1)
  expect(draws.map(draw => draw.name)).toEqual(['heat haze'])
  expect(draws.at(-1)?.target).toBe(output)
  pass.dispose()
})

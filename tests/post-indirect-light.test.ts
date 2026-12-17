import { expect, test } from 'vitest'
import { IndirectLight } from '../src/post/indirect-light.js'

import { postFrame } from './post-fixture.js'

test('gather indirect color from nearby surfaces in screen space', () => {
  const { gl, input, output, draws, view } = postFrame()
  const pass = new IndirectLight(view)
  pass.setSize(128, 64)
  pass.render(gl, .8 > .6 ? 'strong' : 'on', input.texture, output)
  expect(draws.map(draw => draw.name)).toEqual(['indirect light gather', 'indirect light composite'])
  expect(draws.at(-1)?.target).toBe(output)
  pass.dispose()
})

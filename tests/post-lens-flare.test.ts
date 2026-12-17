import { expect, test } from 'vitest'
import { LensFlare } from '../src/post/lens-flare.js'

import { postFrame } from './post-fixture.js'

test('extract lens ghosts and anamorphic streaks from bright hdr regions', () => {
  const { gl, input, output, draws, view } = postFrame()
  const pass = new LensFlare(view)
  pass.setSize(128, 64)
  pass.render(gl, input.texture, output)
  expect(draws.map(draw => draw.name)).toEqual(['flare bright', 'flare ghosts', 'flare streak', 'flare streak', 'flare composite'])
  expect(draws.at(-1)?.target).toBe(output)
  pass.dispose()
})

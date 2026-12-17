import { expect, test } from 'vitest'
import { LightShafts } from '../src/post/light-shafts.js'

import { postFrame } from './post-fixture.js'

test('scatter bright sky through a radial mask around the projected sun', () => {
  const { gl, input, output, draws, view } = postFrame()
  const pass = new LightShafts(view)
  pass.setSize(128, 64)
  pass.render(gl, input.texture, output)
  expect(draws.map(draw => draw.name)).toEqual(['light shaft mask', 'light shaft blur', 'light shaft blur', 'light shaft composite'])
  expect(draws.at(-1)?.target).toBe(output)
  pass.dispose()
})

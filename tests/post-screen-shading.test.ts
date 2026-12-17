import { expect, test } from 'vitest'
import { ScreenShading } from '../src/post/screen-shading.js'

import { postFrame } from './post-fixture.js'

test('composite ambient occlusion and trace short contact shadows', () => {
  const { gl, input, output, draws, view } = postFrame()
  const pass = new ScreenShading(view)
  pass.configure(false, true)
  pass.render(gl, input.texture, null, output)
  expect(draws.map(draw => draw.name)).toEqual(['screen shading'])
  expect(draws.at(-1)?.target).toBe(output)
  pass.dispose()
})

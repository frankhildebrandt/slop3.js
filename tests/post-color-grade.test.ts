import { expect, test } from 'vitest'
import { ColorGrade } from '../src/post/color-grade.js'

import { postFrame } from './post-fixture.js'

test('tone map a linear hdr frame, composite an overlay and apply a film look', () => {
  const { gl, input, output, draws } = postFrame()
  const pass = new ColorGrade()
  pass.render(gl, {
    curve: 'filmic', exposure: 1, adaptation: null, saturation: 1, contrast: 1,
    vignette: true, aberration: false, equipment: null, whiteBalance: .8,
    nightVision: false, look: 'analog',
  }, input.texture, output)
  expect(draws.map(draw => draw.name)).toEqual(['color grade filmic-analog-false'])
  expect(draws.at(-1)?.target).toBe(output)
  pass.dispose()
})

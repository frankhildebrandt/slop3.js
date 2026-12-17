import { expect, test } from 'vitest'
import { VolumetricLight } from '../src/post/volumetric-light.js'

import { postFrame } from './post-fixture.js'

test('march directional light through fog with optional shadow comparisons', () => {
  const { gl, input, output, draws, view, camera } = postFrame()
  const pass = new VolumetricLight(view)
  pass.setSize(128, 64)
  const sunWorld = view.sunView.clone().transformDirection(camera.matrixWorld)
  pass.render(gl, 'dense', null, sunWorld, .8, input.texture, output)
  expect(draws.map(draw => draw.name)).toEqual(['volumetric light march', 'volumetric light composite'])
  expect(draws.at(-1)?.target).toBe(output)
  pass.dispose()
})

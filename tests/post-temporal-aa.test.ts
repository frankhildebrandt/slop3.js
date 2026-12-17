import { expect, test } from 'vitest'
import { TemporalAntialiasing } from '../src/post/temporal-aa.js'

import { postFrame } from './post-fixture.js'

test('resolve color into alternating history targets with projection jitter', () => {
  const { gl, input, draws, view } = postFrame()
  const pass = new TemporalAntialiasing(view)
  pass.setSize(128, 64)
  pass.render(gl, input.texture)
  expect(draws.map(draw => draw.name)).toEqual(['temporal antialiasing'])
  const next = pass.render(gl, input.texture)
  expect(draws[0].target).not.toBe(next)
  expect(next.width).toBe(128)
  expect(pass.render(gl, input.texture)).toBe(draws[0].target)
  pass.dispose()
})

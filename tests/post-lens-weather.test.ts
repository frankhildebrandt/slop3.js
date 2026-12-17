import { expect, test } from 'vitest'
import { LensWeather } from '../src/post/lens-weather.js'

import { postFrame } from './post-fixture.js'

test('distort a rendered lens with drops, frost or water', () => {
  const { gl, input, output, draws } = postFrame()
  const pass = new LensWeather()
  pass.render(gl, { rain: .8, frost: .8 * .2, underwater: 0 }, input.texture, output, 1)
  expect(draws.map(draw => draw.name)).toEqual(['lens weather'])
  expect(draws[0].material.uniforms.rain.value).toBe(.8)
  expect(draws[0].target).toBe(output)
  pass.dispose()
})

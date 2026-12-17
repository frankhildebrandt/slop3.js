import { expect, test } from 'vitest'
import { surfaceCover, rainbowStrength } from '../src/simulation/precipitation.js'

test('recover wetness and snow on a late join and limit rainbows to a low visible sun', () => {
  const prior = { snow: 1, rain: 1 }
  const clear = { snow: 0, rain: 0, hail: 0 }
  expect(surfaceCover(prior, clear, clear, 60)).toEqual({ wetness: 0, snowCover: .5 })
  expect(surfaceCover(clear, clear, { ...clear, hail: 1 }, 12)).toEqual({ wetness: .62, snowCover: .36 })
  const clouds = { rain: .4, cloud: .1, fog: .2 }
  expect(rainbowStrength(clouds, .3)).toBe(1)
  expect(rainbowStrength(clouds, .9)).toBe(0)
  expect(rainbowStrength({ ...clouds, fog: 1 }, .3)).toBe(0)
})

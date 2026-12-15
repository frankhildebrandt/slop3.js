import { expect, test } from 'vitest'
import { seaState } from '../src/animation/sea-state.js'

const calm = { east: 0, south: 0, wind: 0, rain: 0, storms: 0 }

test('calm water has a defined heading and a stationary origin', () => {
  expect(seaState(calm, 0)).toEqual({
    direction: [1, 0], phase: [0, 0], windOffset: [0, 0], swell: 0, chop: 0, foam: 0, storm: 0,
  })
})

test('rain raises short waves, while a full storm saturates the height and whitecaps', () => {
  const rain = seaState({ ...calm, rain: 1 }, 1)
  expect(rain.phase).toEqual([.99, 1.56])
  expect(rain.chop).toBeCloseTo(.36)
  expect(rain.storm).toBeCloseTo(.65)
  const peak = seaState({ east: 3, south: -4, wind: 1, rain: 1, storms: 1 }, 50, 2)
  expect(peak.direction).toEqual([.6, -.8])
  expect([peak.swell, peak.storm, peak.foam]).toEqual([2, 1, 1])
  expect(peak.phase.every(v => v < 2 * Math.PI)).toBe(true)
})

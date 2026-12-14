import { expect, test } from 'vitest'
import { StopCycle } from '../src/animation/stop-cycle.js'

const stops = [
  { id: 'port', dwell: 2, travel: 6 },
  { id: 'hill', dwell: 1, travel: 3 },
  { id: 'hill', dwell: 2, travel: 6 },
]

test('the stop starts on arrival and ends at departure, including before time zero', () => {
  const cycle = new StopCycle(stops)
  expect(cycle.period).toBe(20)
  expect(cycle.at(-8)).toEqual({ index: 2, id: 'hill', elapsed: -2, atStation: true })
  expect(cycle.at(2)).toEqual({ index: 0, id: 'port', elapsed: 0, atStation: false })
  expect(cycle.at(20)).toEqual({ index: 0, id: 'port', elapsed: -2, atStation: true })
})

test('repeated stops count once in a journey and independently for the next arrival', () => {
  const cycle = new StopCycle(stops)
  expect(cycle.journey(1)).toEqual({ previous: 'port', upcoming: ['hill'], atStation: true })
  expect(cycle.journey(9, 1)).toEqual({ previous: 'hill', upcoming: ['port'], atStation: false })
  expect(cycle.arrival('hill', 8)).toBe(8)
  expect(cycle.arrival('hill', 9)).toBe(12)
  expect(cycle.arrival('port', 18, 3)).toBe(37)
  expect(cycle.arrival('park', 8)).toBe(Infinity)
  expect(cycle.arrival('hill', 0)).toBe(8)
})

test('rejects missing visits and invalid times before playback', () => {
  expect(() => new StopCycle([])).toThrow(RangeError)
  for (const [dwell, travel] of [[0, 0], [-1, 5], [2, -1], [Infinity, 1], [NaN, 1]]) {
    expect(() => new StopCycle([{ id: 0, dwell, travel }])).toThrow(RangeError)
  }
  const zero = new StopCycle([{ id: 0, dwell: 0, travel: 1 }])
  expect(zero.at(0).atStation).toBe(false)
  expect(zero.journey(.2).upcoming).toEqual([])
})

test('fractional arrivals and departures keep their exact boundary within a lap', () => {
  const cycle = new StopCycle([{ id: 0, dwell: .1, travel: 1 }, { id: 1, dwell: 1, travel: 100 }])
  expect(cycle.arrival(1, 0)).toBeCloseTo(1.1, 13)
  expect(cycle.at(1.1)).toEqual({ index: 1, id: 1, elapsed: -1, atStation: true })
  expect(cycle.arrival(1, 1.1)).toBe(1.1)
  expect(cycle.at(.1).atStation).toBe(false)
  expect(cycle.at(cycle.arrival(1, 0))).toEqual({ index: 1, id: 1, elapsed: -1, atStation: true })
  expect(cycle.at(2.1).atStation).toBe(false)
})

test('boundary decisions stay consistent across fractional laps and a shifted clock', () => {
  const cycle = new StopCycle([{ id: 'a', dwell: .1, travel: 1 }, { id: 'b', dwell: 1, travel: 100 }])
  for (const laps of [-7, -1, 0, 1, 5, 120]) {
    const time = laps * cycle.period + 1.1
    expect(cycle.at(time - .00001).id).toBe('a')
    expect(cycle.at(time)).toMatchObject({ id: 'b', elapsed: -1, atStation: true })
    expect(cycle.at(time + 1).elapsed).toBe(0)
    expect(cycle.at(time + 1).atStation).toBe(false)
    expect(cycle.arrival('b', time)).toBe(time)
    expect(cycle.arrival('b', time - .7, .7)).toBe(time - .7)
    expect(cycle.arrival('b', time + .00001)).toBeCloseTo(time + cycle.period, 9)
  }
})

test('zero dwell starts at unsigned zero and the next trip may begin immediately', () => {
  const cycle = new StopCycle([{ id: 'a', dwell: 0, travel: 5 }])
  expect(cycle.at(0).elapsed).toBe(0)
  expect(cycle.at(-5).elapsed).toBe(0)
})

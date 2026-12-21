import { expect, test } from 'vitest'
import { rotor } from '../examples/animation-speed-track.js'
import { SpeedTrack } from '../src/animation/speed-track.js'

test('freeze exact source time across a hold and run backwards without a jump', () => {
  const spin = rotor()
  expect(spin(3)).toEqual(spin(2))
  expect(spin(2.5).angle).toBeCloseTo(3 * Math.PI)
  expect(spin(5)).toEqual({ angle: 0, speed: -1 })
  expect(spin(1.5).speed).toBe(.5)
  expect(spin(2.2)).toEqual(spin(3))
})

test('instantaneous speed is the derivative of the sampled clock across joins', () => {
  const keys: [number, number][] = [[-1, 1.5], [2, .4], [4, -2]]
  const clock = new SpeedTrack(keys)
  keys[0][1] = 0
  expect(clock.at(-2).time).toBe(-1.5)
  expect(clock.at(5).time).toBeCloseTo(-.75)
  const h = 1e-5
  for (const t of [-1, 0, 1, 2, 3.2, 4, 5]) {
    expect((clock.at(t+h).time - clock.at(t-h).time) / (2*h)).toBeCloseTo(clock.at(t).speed, 7)
  }
  expect(new SpeedTrack([[4, 2]]).at(5)).toEqual({ time: 2, speed: 2 })
})

test('reject duplicate times and nonfinite speeds', () => {
  expect(() => new SpeedTrack([])).toThrow(RangeError)
  expect(() => new SpeedTrack([[0, 0], [0, 1]])).toThrow(RangeError)
  expect(() => new SpeedTrack([[0, NaN]])).toThrow(RangeError)
  expect(() => rotor()(Infinity)).toThrow(RangeError)
})

import { expect, test } from 'vitest'
import { Spring } from '../src/animation/spring.js'

test.each([0, .35, .99999999, 1])('a held target gives the same state at different frame rates (damping %s)', damping => {
  function run(fps: number) {
    const motion = new Spring(-1)
    for (let i = 0; i < fps / 2; i++) motion.step(3, 1 / fps, 1.1, damping)
    return motion
  }
  const single = run(2)
  for (const fps of [24, 60, 144]) {
    const spring = run(fps)
    expect(spring.value).toBeCloseTo(single.value, 10)
    expect(spring.velocity).toBeCloseTo(single.velocity, 10)
  }
})

test('frequency controls the exact period of an undamped spring', () => {
  const spring = new Spring()
  expect(spring.step(1, .125, 2, 0)).toBeCloseTo(1)
  expect(spring.velocity).toBeCloseTo(4 * Math.PI)
  expect(spring.step(1, .125, 2, 0)).toBeCloseTo(2)
  expect(spring.step(1, .25, 2, 0)).toBeCloseTo(0)
})

test('critical damping approaches the target without overshooting and copes with a suspended clock', () => {
  const spring = new Spring(3)
  for (let i = 0; i < 42; i++) {
    const previous = spring.value
    expect(spring.step(-2, .016, 1, 1)).toBeLessThan(previous)
    expect(spring.value).toBeGreaterThan(-2)
  }
  expect(spring.step(-2, 600)).toBe(-2)
  expect(spring.velocity).toBe(0)
})

test('changing the target keeps momentum and snap clears it', () => {
  const spring = new Spring(0)
  const value = spring.step(1, .05)
  const velocity = spring.velocity
  expect(velocity).toBeGreaterThan(0)
  expect(spring.step(-1, 0)).toBe(value)
  expect(spring.velocity).toBe(velocity)
  expect(spring.step(-1, .001)).toBeGreaterThan(value)
  expect(spring.snap(9)).toBe(9)
  expect(spring.velocity).toBe(0)
  expect(spring.step(9, .1)).toBe(9)
})

test('rejecting invalid inputs leaves the current state intact', () => {
  const spring = new Spring(3)
  expect(() => new Spring(NaN)).toThrow(RangeError)
  expect(() => spring.snap(Infinity)).toThrow(RangeError)
  for (const [target, dt, frequency, damping] of [
    [Infinity, .1, 2, .9], [1, -1, 2, .9], [1, Infinity, 2, .9], [1, .1, 0, .5],
    [1, .1, NaN, .8], [1, .1, 1, -.1], [1, .1, 1, 1.1],
  ]) expect(() => spring.step(target, dt, frequency, damping)).toThrow(RangeError)
  expect(spring.value).toBe(3)
  expect(spring.velocity).toBe(0)
})

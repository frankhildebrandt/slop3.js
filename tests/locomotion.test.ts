import { expect, test } from 'vitest'
import { strideAt } from '../src/animation/stride.js'
import { twoBone } from '../src/animation/two-bone.js'
import { blinkClosure, blinkTrack } from '../src/animation/blink.js'
import { sliderCrank } from '../src/animation/slider-crank.js'

test('land, push off and swing through midair at a configurable support fraction', () => {
  expect(strideAt(0, .5, -.3, .6)).toEqual({ travel: 1, rise: 0, pitch: -.3 })
  expect(strideAt(.25, .5, -.3, .6)).toEqual({ travel: 0, rise: 0, pitch: 0 })
  expect(strideAt(.5, .5, -.3, .6).pitch).toBeCloseTo(.6, 12)
  expect(strideAt(.75, .5, -.3, .6)).toMatchObject({ travel: 0, rise: 1 })
  expect(strideAt(-.25, .5, -.3, .6)).toEqual(strideAt(.75, .5, -.3, .6))
  expect(() => strideAt(0, 1, 0, 0)).toThrow(RangeError)
})

test('a right triangle bends by a quarter turn and unreachable targets stay finite', () => {
  const { bend, offset } = twoBone(3, 4, 5)
  expect(bend).toBeCloseTo(Math.PI / 2, 12)
  expect(offset).toBeCloseTo(Math.atan2(4, 3), 12)
  expect(twoBone(1, 2, 0)).toEqual({ distance: 1, offset: Math.PI, bend: Math.PI })
  expect(twoBone(1, 1, 0)).toEqual({ distance: 0, offset: Math.PI / 2, bend: Math.PI })
  expect(twoBone(2, 1, 8, .1).distance).toBe(2.9)
  expect(() => twoBone(1, 0, 0)).toThrow(RangeError)
})

test('blinks close, hold and reopen even when the blink straddles a loop', () => {
  const times = { closing: .1, hold: .05, opening: .2 }
  const sample = blinkTrack(3, [1, 2.9], times)
  expect(blinkClosure(.05, times)).toBeCloseTo(.5)
  expect(sample(0)).toBeCloseTo(1)
  expect(sample(1.25)).toBeCloseTo(.5)
  expect(sample(-2)).toBe(0)
  expect(sample(2)).toBe(0)
  expect(sample(4.13)).toBe(1)
  expect(() => blinkTrack(0, [], times)).toThrow(RangeError)
})

test('the piston stays on its axis and the connecting rod has constant length throughout a turn', () => {
  const crank = sliderCrank(.5, 2)
  expect(crank(Math.PI / 2).height).toBeCloseTo(2.5, 12)
  expect(crank(-Math.PI / 2).height).toBeCloseTo(1.5, 12)
  for (let i = 0; i < 100; i++) {
    const { reach, lift, tilt, height } = crank(i / 10)
    expect(reach - 2 * Math.sin(tilt)).toBeCloseTo(0, 12)
    expect(lift + 2 * Math.cos(tilt)).toBeCloseTo(height, 12)
  }
  expect(() => sliderCrank(2, 1)).toThrow(RangeError)
})

test('the foot stays continuous at both ends of the swing', () => {
  const step = (t: number) => strideAt(t, .61)
  for (const t of [.61, 1]) {
    expect(step(t - 1e-9).travel).toBeCloseTo(step(t).travel, 7)
    expect(step(t - 1e-9).rise).toBeCloseTo(0, 7)
    expect(step(t - 1e-9).pitch).toBeCloseTo(step(t).pitch, 7)
  }
})

test('the two links reach the same point after folding and extension limits', () => {
  for (const distance of [0, .12, .38, .64, 1.1]) {
    const leg = twoBone(.39, .32, distance, .001)
    const x = .39 * Math.sin(leg.offset) + .32 * Math.sin(leg.offset - leg.bend)
    const y = .39 * Math.cos(leg.offset) + .32 * Math.cos(leg.offset - leg.bend)
    expect(x).toBeCloseTo(0, 10)
    expect(y).toBeCloseTo(leg.distance, 10)
  }
  expect(() => twoBone(1, 1, .1, 1)).toThrow(RangeError)
})

test('overlapping eyelids use the strongest closure and keep a private copy of the clip', () => {
  const onset = [1, 1.1]
  const timing = { closing: .1, hold: 0, opening: .1 }
  const sample = blinkTrack(2, onset, timing)
  onset.length = 0
  timing.closing = .3
  expect(sample(1.15)).toBeCloseTo(.5)
  expect(sample(1.12)).toBeCloseTo(.896)
  expect(sample(3.12)).toBeCloseTo(.896)
})

test('the slider follows a complete turn in either direction', () => {
  const crank = sliderCrank(.2, .53)
  const pose = crank(-.235), repeat = crank(2 * Math.PI - .235)
  expect(pose.height).toBeCloseTo(repeat.height, 12)
  expect(pose.tilt).toBeCloseTo(repeat.tilt, 12)
  expect(crank(Math.PI - .27).tilt).toBeCloseTo(-crank(.27).tilt, 12)
})

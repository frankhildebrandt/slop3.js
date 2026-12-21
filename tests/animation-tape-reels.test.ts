import { expect, test } from 'vitest'
import { tapeReels } from '../src/animation/tape-reels.js'

test('both hubs complete the requested number of turns', () => {
  const full = tapeReels(2, 5, 6.5, 1)
  expect(full.supplyRadius).toBe(2)
  expect(full.takeUpRadius).toBe(5)
  expect(full.supplyAngle).toBeCloseTo(13 * Math.PI, 11)
  expect(full.takeUpAngle).toBeCloseTo(full.supplyAngle, 11)
  expect(full.travel).toBeCloseTo(7 * Math.PI * 6.5, 11)
  expect(tapeReels(2, 5, 6.5, 0)).toEqual({
    supplyRadius: 5, takeUpRadius: 2, supplyAngle: 0, takeUpAngle: 0, travel: 0,
  })
})

test('absolute seeking preserves pack area and rim travel, including reverse motion', () => {
  const sample = (p: number) => tapeReels(3, 10, 52, p)
  let a = sample(.02)
  for (const p of [.65, 1, .14, .14, 0, .5, .99]) {
    const b = sample(p)
    expect(b.supplyRadius ** 2 + b.takeUpRadius ** 2).toBeCloseTo(109, 11)
    expect(b.supplyRadius).toBeCloseTo(sample(1 - p).takeUpRadius, 11)
    const supply = (b.supplyAngle - a.supplyAngle) * (a.supplyRadius + b.supplyRadius) / 2
    const takeUp = (b.takeUpAngle - a.takeUpAngle) * (a.takeUpRadius + b.takeUpRadius) / 2
    expect(supply).toBeCloseTo(b.travel - a.travel, 9)
    expect(takeUp).toBeCloseTo(supply, 9)
    a = b
  }
})

test('initial motion survives sub-precision changes in the radii', () => {
  const p = tapeReels(1, 1 + Number.EPSILON, 4, 1e-12)
  expect(p.supplyAngle).toBeGreaterThan(0)
  expect(p.takeUpAngle).toBeCloseTo(8e-12 * Math.PI, 22)
})

test('rejects invalid reel dimensions, turns and tape positions', () => {
  for (const x of [NaN, Infinity, -Infinity, 0, -1]) {
    expect(() => tapeReels(x, 8, 2, 0)).toThrow(RangeError)
    expect(() => tapeReels(2, x, 2, 0)).toThrow(RangeError)
    expect(() => tapeReels(2, 8, x, 0)).toThrow(RangeError)
  }
  for (const x of [-.01, 1.01, NaN, Infinity]) expect(() => tapeReels(2, 8, 1, x)).toThrow(RangeError)
  expect(() => tapeReels(2, 2, 1, .2)).toThrow(RangeError)
  expect(() => tapeReels(3, 2, 1, .2)).toThrow(RangeError)
})

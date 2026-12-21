import { expect, test } from 'vitest'
import { scopeSignal } from '../examples/animation-crt-power.js'
import { crtPower } from '../src/animation/crt-power.js'

test('finite progress outside the interval holds the lit or the dark endpoint', () => {
  for (const p of [-10, 0]) expect(crtPower(p)).toEqual({ width: 1, height: 1, picture: 1, glow: 0 })
  for (const p of [1, 10]) expect(crtPower(p)).toEqual({ width: 0, height: 0, picture: 0, glow: 0 })
  for (const p of [NaN, Infinity, -Infinity]) expect(() => crtPower(p)).toThrow(RangeError)
})

test('the picture gives way to a bright line, a point and a fading afterglow', () => {
  const line = crtPower(.35)
  expect(line.width).toBeGreaterThan(.9)
  expect(line.height).toBeLessThan(.02)
  expect(line.picture).toBe(0)
  expect(line.glow).toBe(1)
  const dot = crtPower(.68)
  expect(dot.width).toBeLessThan(.02)
  expect(dot.height).toBeLessThan(.02)
  expect(dot.glow).toBeGreaterThan(.85)
  expect(crtPower(.9).glow).toBeLessThan(dot.glow)
  expect(crtPower(.9).glow).toBeGreaterThan(0)
  expect(crtPower(.35)).toEqual(line)
})

test('the raster shrinks continuously with all gains bounded', () => {
  let prev = crtPower(0)
  for (let i = 1; i <= 500; i++) {
    const next = crtPower(i / 500)
    for (const key of ['width', 'height', 'picture', 'glow'] as const) {
      expect(next[key]).toBeGreaterThanOrEqual(0)
      expect(next[key]).toBeLessThanOrEqual(1)
      expect(Math.abs(next[key] - prev[key])).toBeLessThan(.08)
      if (key !== 'glow') expect(next[key]).toBeLessThanOrEqual(prev[key])
    }
    prev = next
  }
})

test('the example restores the same trace in reverse at the requested speed', () => {
  expect(scopeSignal(0)).toEqual({ width: 360, height: 240, picture: 1, glow: 0 })
  expect(scopeSignal(3.6)).toEqual({ width: 0, height: 0, picture: 0, glow: 0 })
  for (const key of ['width', 'height', 'picture', 'glow'] as const) {
    expect(scopeSignal(1.8)[key]).toBeCloseTo(scopeSignal(5.4)[key], 9)
    expect(scopeSignal(1.7, .5)[key]).toBeCloseTo(scopeSignal(1.8)[key], 9)
  }
  for (const value of [0, -1, NaN, Infinity]) expect(() => scopeSignal(2, value)).toThrow(RangeError)
})

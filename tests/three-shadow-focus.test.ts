import { Vector3 } from 'three'
import { expect, test } from 'vitest'
import { ShadowFocus } from '../src/three/shadow-focus.js'

test('lock the target to whole shadow texels without moving it along the light direction', () => {
  const focus = new ShadowFocus(.1)
  const sun = new Vector3(0, 0, 1)
  const target = new Vector3(.22, .79, 3.125)
  expect(focus.snap(target, sun, .5)).toBe(target)
  expect(target.toArray()).toEqual([0, 1, 3.125])
  expect(sun.toArray()).toEqual([0, 0, 1])
})

test('initialize once at night, defer edits and commit movement only on a refresh', () => {
  const focus = new ShadowFocus(.125)
  const target = new Vector3()
  const sun = new Vector3(0, -1, 0)
  const draw = (time: number) => focus.refresh(target, sun, time, 2, .1)
  expect(draw(0)).toBe(true)
  focus.invalidate()
  expect(draw(1)).toBe(false)
  sun.set(0, 1, 0)
  expect(draw(2)).toBe(true)
  target.x = 2
  expect(draw(2.05)).toBe(false)
  expect(draw(2.125)).toBe(true)
  expect(draw(3)).toBe(false)
  sun.set(.5, .5, 0).normalize()
  expect(draw(4)).toBe(true)
  focus.invalidate()
  expect(draw(4.5)).toBe(true)
  focus.reset()
  expect(draw(4.51)).toBe(true)
})

test('overhead lights have a stable horizontal basis and invalid map sizes leave targets intact', () => {
  const shadow = new ShadowFocus(0)
  const sun = new Vector3(0, 1, 0)
  const target = new Vector3(1.4, 2.9, .7)
  expect(shadow.snap(target, sun, 1).toArray()).toEqual([1, 2.9, 1])
  expect(() => shadow.snap(target, sun, 0)).toThrow(RangeError)
  expect(() => new ShadowFocus(NaN)).toThrow(RangeError)
  expect(target.toArray()).toEqual([1, 2.9, 1])
})

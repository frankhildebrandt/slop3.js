import { expect, test } from 'vitest'
import { Quadruped } from '../src/animation/quadruped.js'

test('the diagonal trot pairs opposite legs and lifts the trunk twice per stride', () => {
  const pose = new Quadruped().sample(Math.PI / 2, 1)
  expect(pose.lift).toBeCloseTo(.088)
  expect(pose.pitch).toBeCloseTo(0)
  expect(pose.upper[0]).toBeCloseTo(.42)
  expect(pose.upper[0]).toBeCloseTo(pose.upper[3])
  expect(pose.upper[1]).toBeCloseTo(pose.upper[2])
  expect(pose.upper[1]).toBeCloseTo(-.42)
  expect(pose.sample(0, 1).lower[0]).toBeCloseTo(-.56)
  expect(pose.lower[3]).toBeCloseTo(-.45)
})

test('the canter adds a suspension phase and retains the diagonal pair', () => {
  const pose = new Quadruped().sample(Math.PI, 2)
  expect(pose.lift).toBeCloseTo(.13)
  pose.sample(Math.PI / 2, 2, .5)
  expect(pose.pitch).toBeCloseTo(-.0125)
  expect(pose.upper[1]).toBeCloseTo(pose.upper[2])
  expect(pose.upper[3]).not.toBeCloseTo(pose.upper[0])
})

test('intermediate gaits wrap continuously and reuse the pose down to a full stop', () => {
  const pose = new Quadruped().sample(-.7, .6)
  const { upper, lower } = pose, angles = [...upper, ...lower]
  expect(pose.sample(Math.PI * 2 - .7, .6)).toBe(pose)
  expect(pose.upper).toBe(upper)
  expect(pose.lower).toBe(lower)
  for (const [i, value] of [...upper, ...lower].entries()) expect(value).toBeCloseTo(angles[i])
  pose.sample(.5, 1.5, 0)
  for (const value of [pose.lift, pose.pitch, ...upper, ...lower]) expect(value).toBeCloseTo(0)
})

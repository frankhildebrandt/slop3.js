import { expect, test } from 'vitest'
import { StepPose } from '../src/camera/step-pose.js'

test('the eye eases into a step without changing the physical height', () => {
  const pose = new StepPose()
  pose.advance([0, 1, 0], .5, .5, 'steady', .016)
  expect(pose.sample([1, 1.5, 0], .5).body).toEqual([.5, 1.25, 0])
  expect(pose.sample([1, 1.5, 0], 1).eyeBase).toBeCloseTo(1.0984, 3)
  pose.reset()
  expect(pose.sample([10, 4, 0], 0).eyeBase).toBe(4)
})

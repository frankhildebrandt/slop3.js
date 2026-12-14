import { PerspectiveCamera } from 'three'
import { expect, test } from 'vitest'
import { CaptureSchedule, captureSize } from '../src/three/capture.js'

test('capture on motion, wait longer at rest, and stop deferring once the mirror is stale', () => {
  const camera = new PerspectiveCamera()
  const schedule = new CaptureSchedule({ moving: .05, still: .125, maxWait: .25 })
  expect(schedule.due(camera, 0, false)).toBe(true)
  schedule.record(camera, 0, 1)
  expect(schedule.due(camera, .05)).toBe(false)
  camera.position.z = .2
  expect(schedule.due(camera, .04)).toBe(false)
  expect(schedule.due(camera, .05)).toBe(true)
  expect(schedule.due(camera, .13, false)).toBe(false)
  expect(schedule.due(camera, .25, false)).toBe(true)
})

test('a slow frame lowers the cadence, equivalent quaternions remain still and invalidation wins', () => {
  const camera = new PerspectiveCamera()
  const schedule = new CaptureSchedule({ moving: .02, still: .1, maxWait: .25 })
  schedule.record(camera, 0, 1)
  camera.quaternion.set(0, 0, 0, -1)
  expect(schedule.due(camera, .05)).toBe(false)
  camera.rotateY(.1)
  expect(schedule.due(camera, .05)).toBe(true)
  schedule.record(camera, .05, 30)
  expect(schedule.due(camera, .25)).toBe(false)
  expect(schedule.due(camera, .28)).toBe(true)
  schedule.reset()
  expect(schedule.due(camera, .06, false)).toBe(true)
  expect(() => new CaptureSchedule({ moving: .05, still: .25, maxWait: .1 })).toThrow(RangeError)
})

test('fit portrait and landscape targets within both the scale and pixel limits', () => {
  const budget = { width: 768, height: 432, scale: .5 }
  expect(captureSize(1920, 1080, budget)).toEqual([768, 432])
  expect(captureSize(1080, 1920, budget)).toEqual([243, 432])
  expect(captureSize(640, 360, budget)).toEqual([320, 180])
  expect(captureSize(1, 1, budget)).toEqual([1, 1])
  expect(() => captureSize(0, 1200, budget)).toThrow(RangeError)
})

import { expect, test } from 'vitest'
import { captureRatio, captureSize } from '../src/three/capture.js'

test('share manual scale and profile limits across targets and the primary canvas', () => {
  const limits = { width: 400, height: 100, scale: 2 }
  expect(captureRatio(111, 63, limits)).toBe(100 / 63)
  expect(captureSize(111, 63, limits)).toEqual([176, 100])
  expect(captureRatio(120, 45, limits)).toBe(2)
})

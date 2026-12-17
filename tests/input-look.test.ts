import { expect, test } from 'vitest'
import { turnLook, viewDirection, movementAxes } from '../src/input/look.js'

test('diagonals respect the speed cap and a right turn rotates forward toward east', () => {
  const pose = { yaw: 0, pitch: 0 }
  turnLook(pose, 1, -2, Math.PI / 2)
  expect(pose.pitch).toBe(1.55)
  const { east, south } = movementAxes(pose.yaw, { forward: 1, strafe: 1 }, 5)
  expect(Math.hypot(east, south)).toBeCloseTo(5)
  expect(east).toBeGreaterThan(0)
  expect(viewDirection({ ...pose, pitch: 0 }, [0, 0, 0])[0]).toBe(1)
})

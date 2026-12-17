import { expect, test } from 'vitest'
import { stereoField } from '../src/audio/spatial.js'

test('vertical distance attenuates without panning and yaw reverses left and right', () => {
  expect(stereoField([0, 0, 0], [0, 0, 0], 0, 8)).toEqual({ gain: 1, pan: 0 })
  expect(stereoField([0, 9, 0], [0, 0, 0], 0, 8)).toEqual({ gain: 0, pan: 0 })
  expect(stereoField([4, 0, 0], [0, 0, 0], Math.PI, 8).pan).toBeCloseTo(-.85)
})

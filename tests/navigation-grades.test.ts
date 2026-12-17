import { expect, test } from 'vitest'
import { rampEnvelope, terrainGuide, alignRunningGrade } from '../src/navigation/grades.js'

test('slope constraints propagate around the final corner, preserving fixed platforms', () => {
  const points = [{ x: 0, z: 0 }, { x: 12, z: 0 }, { x: 12, z: 12 }, { x: 0, z: 12 }]
  expect(rampEnvelope(points, [4, 0, 0, 0], 'floor', 4)).toEqual([4, 1, 0, 1])
  expect(rampEnvelope(points, [0, 10, 10, 10], 'ceiling', 4)).toEqual([0, 3, 6, 3])
  expect(terrainGuide(points, [4, 4, 4, 4], 20, 6)).toEqual([4, 4, 4, 4])
  expect(alignRunningGrade(points, [0, undefined, 6, undefined], 12)).toEqual([0, 3, 6, 3])
})

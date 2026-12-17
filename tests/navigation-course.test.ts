import { expect, test } from 'vitest'
import { courseFrom, pointOnCourse, chartDistance } from '../src/navigation/course.js'

test('chart courses run clockwise from north with a positive starboard offset', () => {
  expect(courseFrom([0, -9])).toBe(0)
  expect(courseFrom([-1, 0])).toBe(270)
  expect(pointOnCourse([1, 1], 0, 4, 3)).toEqual([4, -3])
  expect(chartDistance([1, 1], [4, -3])).toBe(5)
  expect(courseFrom(pointOnCourse([0, 0], 314, 150))).toBe(314)
})

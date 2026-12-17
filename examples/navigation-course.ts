import { courseFrom, pointOnCourse, chartDistance } from 'slop3.js/navigation/course'

export function bearing(degrees: number, sideways: number) {
  const end = pointOnCourse([0, 0], degrees, 80, sideways)
  return { end, heading: courseFrom(end), distance: chartDistance([0, 0], end) }
}

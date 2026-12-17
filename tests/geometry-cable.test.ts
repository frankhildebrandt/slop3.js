import { expect, test } from 'vitest'
import { cablePoint, spanPoint, terminalRopePoint, turnLength } from '../src/geometry/cable.js'

test('spans meet their attachments, sag in the middle and reverse round a semicircular terminal', () => {
  const sag = { ratio: .1, maximum: 3 }
  const route: [number, number, number][] = [[0, 3, 0], [20, 7, 0], [80, 7, 0]]
  expect(cablePoint(route, .25, sag)).toEqual([20, 7, 0])
  expect(cablePoint(route, .125, sag)).toEqual([10, 3, 0])
  expect(spanPoint(route[1], route[2], .5, sag)).toEqual([50, 4, 0])
  const end = terminalRopePoint(turnLength(2, 1), 2, 1)
  expect(end.across).toBe(-4)
  expect(end.along).toBeCloseTo(0)
  expect(end.angle).toBeCloseTo(Math.PI)
})

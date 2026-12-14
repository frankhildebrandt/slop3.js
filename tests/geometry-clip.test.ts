import { expect, test } from 'vitest'
import { splitPolygon, subtractConvex } from '../src/geometry/clip.js'

test('a cut through a panel interpolates color and UV on both new edges', () => {
  const panel = [[0, 0, 0, 2, 0], [2, 0, 0, 6, 1], [2, 1, 0, 8, 1], [0, 1, 0, 4, 0]]
  const { inside, outside } = splitPolygon(panel, [1, 0, 0, .5])
  expect(inside).toEqual([panel[0], [.5, 0, 0, 3, .25], [.5, 1, 0, 5, .25], panel[3]])
  expect(outside).toEqual([inside[1], panel[1], panel[2], inside[2]])
  expect(subtractConvex(panel, [[-1, 0, 0, -.5], [1, 0, 0, 1.5]])).toEqual([
    inside, [[1.5, 0, 0, 5, .75], panel[1], panel[2], [1.5, 1, 0, 7, .75]],
  ])
})

test('a tangent edge stays single, a coplanar face belongs inside and empty cuts preserve the input', () => {
  const face = [[0, 0, 0], [1, 0, 0], [0, 1, 0]]
  expect(splitPolygon(face, [1, -1, 0, 0])).toEqual({
    inside: [face[0], [.5, .5, 0], face[2]], outside: [face[0], face[1], [.5, .5, 0]],
  })
  expect(subtractConvex(face, [[0, 0, 1, 0]])).toEqual([])
  expect(subtractConvex(face, [])).toEqual([face])
  expect(subtractConvex(face, [[1, 0, 0, 0]])).toEqual([face])
  expect(() => splitPolygon([[0, 0, 0], [1, 0, 0, 1], [0, 1, 0]], [1, 0, 0, .5])).toThrow(RangeError)
  expect(() => splitPolygon(face, [0, 0, 0, 2])).toThrow(RangeError)
})

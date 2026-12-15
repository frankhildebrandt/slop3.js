import { expect, test } from 'vitest'
import { oceanPlane } from '../src/three/ocean-plane.js'

test('prepare a horizontal unit surface with matching terrain water streams', () => {
  const plane = oceanPlane(2, 30)
  expect(plane.index?.count).toBe(24)
  expect(plane.getAttribute('position').count).toBe(9)
  expect(plane.getAttribute('normal').getY(3)).toBeCloseTo(1)
  expect(plane.getAttribute('waterFlow').itemSize).toBe(3)
  expect([...plane.getAttribute('waterFlow').array]).toEqual(new Array(27).fill(0))
  for (const id of ['waterSwell', 'skylight', 'waterDepth']) {
    expect([...plane.getAttribute(id).array]).toEqual(new Array(9).fill(id === 'waterDepth' ? -30 : 1))
  }
  plane.dispose()
})

test('reject fractional topology or invalid depth', () => {
  expect(() => oceanPlane(.5, 1)).toThrow(RangeError)
  expect(() => oceanPlane(1, -9)).toThrow(RangeError)
})

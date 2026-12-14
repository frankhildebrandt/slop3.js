import { Vector3 } from 'three'
import { expect, test } from 'vitest'
import { beamBetween, rodBetween } from '../src/three/spans.js'

test('rods span both endpoints, beams can overlap their neighbours without moving the anchors', () => {
  const a = new Vector3(2, 6, -3), b = new Vector3(2, 1, -3)
  const rod = rodBetween(a, b, .5, 8)
  const beam = beamBetween(a, b, .2, .4, 1)
  rod.computeBoundingBox()
  beam.computeBoundingBox()
  expect(rod.boundingBox!.min.toArray()).toEqual([1.5, 1, -3.5])
  expect(rod.boundingBox!.max.toArray()).toEqual([2.5, 6, -2.5])
  expect(beam.boundingBox!.min.y).toBeCloseTo(.5)
  expect(beam.boundingBox!.max.y).toBeCloseTo(6.5)
  expect(a.toArray()).toEqual([2, 6, -3])
  expect(b.toArray()).toEqual([2, 1, -3])
  rod.dispose()
  beam.dispose()
})

test('reject coincident endpoints and unsupported section sizes before allocating a mesh', () => {
  const a = new Vector3(), b = new Vector3(1, 3, 2)
  expect(() => rodBetween(a, a, 1)).toThrow(RangeError)
  expect(() => rodBetween(a, b, 0)).toThrow(RangeError)
  expect(() => rodBetween(a, b, 1, 2)).toThrow(RangeError)
  expect(() => beamBetween(a, b, 1, NaN)).toThrow(RangeError)
  expect(() => beamBetween(a, b, 1, 1, -2)).toThrow(RangeError)
})

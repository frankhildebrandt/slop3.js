import { expect, test } from 'vitest'
import { faceSurface } from '../src/geometry/drape.js'

test('drape a decal across a fold and reject back-facing facets', () => {
  const shape = { points: [0,0,0, 1,0,1, 0,1,0, 1,1,0], triangles: [0,1,2,0, 1,3,2,0, 2,1,0,2] }
  const face = faceSurface(shape, -1)
  expect(face.frontAt(.5, .2)).toBeCloseTo(.5)
  expect(face.frontAt(.7, .9)).toBeCloseTo(.1)
  expect(face.frontAt(2, 1)).toBe(-1)
  const strip = face.drape([[.2,.2],[.8,.2],[.8,.8],[.2,.8]], .03)
  expect(strip.triangles.length).toBe(8)
  for (let i = 0; i < strip.points.length; i += 3) {
    const [x,y,z] = strip.points.slice(i, i + 3)
    expect(z).toBeCloseTo(.03 + face.frontAt(x, y))
  }
  expect(face.drape([], 0).points).toEqual([])
  expect(() => faceSurface({ ...shape, triangles: [0, 22, 1, 0] }, 0)).toThrow(RangeError)
})

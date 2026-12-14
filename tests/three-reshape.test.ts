import { BufferGeometry, Float32BufferAttribute, Uint8BufferAttribute } from 'three'
import { expect, test } from 'vitest'
import { splitPolygon } from '../src/geometry/clip.js'
import { reshapeGeometry } from '../src/three/reshape.js'

test('cut indexed faces into fans with the original material groups and normalized colors', () => {
  const source = new BufferGeometry()
  source.setAttribute('color', new Uint8BufferAttribute([0, 255, 255, 0], 1, true))
  source.setAttribute('position', new Float32BufferAttribute([0, 0, 0, 2, 0, 0, 2, 2, 0, 0, 2, 0], 3))
  source.setIndex([0, 1, 2, 0, 2, 3])
  source.addGroup(0, 3, 12)
  source.addGroup(3, 3, 4)
  const result = reshapeGeometry(source, face => [splitPolygon(face, [1, 0, 0, 1]).inside])
  expect(result.index).toBeNull()
  expect(result.groups).toEqual([{ start: 0, count: 3, materialIndex: 12 }, { start: 3, count: 6, materialIndex: 4 }])
  expect([...result.getAttribute('color').array]).toEqual([0, .5, .5, 0, .5, .5, 0, .5, 0])
  expect(source.getAttribute('position').count).toBe(4)
})

test('an empty cut is valid, incomplete vertex channels and discrete joint IDs cannot be interpolated', () => {
  const source = new BufferGeometry()
  source.setAttribute('position', new Float32BufferAttribute([0, 0, 0, 2, 0, 0, 2, 2, 0], 3))
  const empty = reshapeGeometry(source, () => [])
  expect(empty.getAttribute('position').count).toBe(0)
  expect(empty.groups).toEqual([])
  expect(() => reshapeGeometry(source, () => [[[0], [1], [2]]])).toThrow(RangeError)
  source.setAttribute('skinIndex', new Uint8BufferAttribute([0, 2, 1], 1))
  expect(() => reshapeGeometry(source, face => [face])).toThrow(RangeError)
})

test('a bad vertex reference or fractional group cannot create NaN triangles', () => {
  const source = new BufferGeometry()
  source.setAttribute('position', new Float32BufferAttribute([0, 0, 0, 2, 0, 0, 2, 2, 0], 3))
  source.setIndex([0, 1, 3])
  expect(() => reshapeGeometry(source, face => [face])).toThrow(RangeError)
  source.setIndex([0, 1, 2, 1, 2, 0])
  source.addGroup(.5, 3)
  expect(() => reshapeGeometry(source, face => [face])).toThrow(RangeError)
})

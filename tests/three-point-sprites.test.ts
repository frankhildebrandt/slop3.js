import { expect, test } from 'vitest'
import { BufferGeometry, Float32BufferAttribute, Uint8BufferAttribute, type InstancedBufferAttribute } from 'three'
import { PointSprites } from '../src/three/point-sprites.js'

test('sprites borrow point arrays, preserve normalized attributes and publish just changed prefixes', () => {
  const points = new BufferGeometry()
  const xyz = new Float32BufferAttribute(new Float32Array(12), 3)
  const tint = new Uint8BufferAttribute(new Uint8Array(12), 3, true)
  points.setAttribute('position', xyz).setAttribute('tint', tint)
  const sprites = new PointSprites(points)
  const quad = sprites.sync()
  expect(quad.instanceCount).toBe(4)
  const centers = quad.getAttribute('center') as InstancedBufferAttribute
  expect(centers.array).toBe(xyz.array)
  expect(quad.getAttribute('tint').normalized).toBe(true)
  points.setDrawRange(0, 2)
  xyz.needsUpdate = true
  expect(sprites.sync()).toBe(quad)
  expect(centers.updateRanges).toEqual([{ start: 0, count: 6 }])
  sprites.sync()
  expect(centers.version).toBe(1)
  points.setDrawRange(0, 3)
  sprites.sync()
  expect(centers.updateRanges).toEqual([{ start: 0, count: 9 }])
  let owned = true
  points.addEventListener('dispose', () => { owned = false })
  sprites.dispose()
  expect(owned).toBe(true)
})

test('rejects ambiguous or offset input streams', () => {
  const points = new BufferGeometry()
  expect(() => new PointSprites(points)).toThrow()
  points.setAttribute('position', new Float32BufferAttribute([0, 0, 0], 3))
  points.setDrawRange(1, 1)
  expect(() => new PointSprites(points).sync()).toThrow()
  points.setAttribute('center', new Float32BufferAttribute([1], 1))
  expect(() => new PointSprites(points)).toThrow()
})

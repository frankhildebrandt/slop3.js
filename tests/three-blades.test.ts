import { Sphere, Vector3, type InterleavedBufferAttribute } from 'three'
import { expect, test } from 'vitest'
import { bladeGeometry } from '../src/three/blades.js'

const bounds = new Sphere(new Vector3(2, 1, 2), 4)

test('share one interleaved instance stream with the existing wind shaders and retain the caller bounds', () => {
  const rows = Float32Array.of(0, 0, 0, 1, 0, .125, 2, 3, 1, 2, .5, 1, .25, 3)
  const g = bladeGeometry(rows, 2, bounds)
  expect(g.instanceCount).toBe(2)
  expect(g.getAttribute('position').count).toBe(6)
  expect(g.getAttribute('position').getY(5)).toBe(1)
  expect(g.getAttribute('position').getX(5)).toBe(0)
  expect(g.getAttribute('normal').getZ(4)).toBe(1)
  expect([...g.index!.array]).toEqual([0, 1, 3, 0, 3, 2, 2, 3, 5, 2, 5, 4])
  const root = g.getAttribute('grassRoot') as InterleavedBufferAttribute
  const shape = g.getAttribute('grassShape') as InterleavedBufferAttribute
  expect(root.array).toBe(rows)
  expect(shape.data).toBe(root.data)
  expect(root.getX(1)).toBe(3)
  expect(shape.getZ(1)).toBe(.25)
  expect(g.getAttribute('grassType').getX(1)).toBe(3)
  expect(g.boundingSphere).toEqual(bounds)
  expect(g.boundingSphere).not.toBe(bounds)
  g.dispose()
})

test('accept zero blades, reject broken records and missing bend segments or bounds', () => {
  const empty = bladeGeometry(new Float32Array(), 1, bounds)
  expect(empty.instanceCount).toBe(0)
  empty.dispose()
  expect(() => bladeGeometry(new Float32Array(8), 1, bounds)).toThrow(RangeError)
  expect(() => bladeGeometry(new Float32Array(7), 0, bounds)).toThrow(RangeError)
  expect(() => bladeGeometry(new Float32Array(7), 1, new Sphere())).toThrow(RangeError)
})

test('reject an unusable wind envelope even when the radius is positive', () => {
  const invalid = new Sphere(new Vector3(0, NaN, 0), 2)
  expect(() => bladeGeometry(new Float32Array(7), 1, invalid)).toThrow(RangeError)
})

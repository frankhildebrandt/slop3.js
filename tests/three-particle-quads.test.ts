import { expect, test } from 'vitest'
import { particleQuads } from '../src/three/particle-quads.js'

test('create one clockwise quad and keep caller-owned per-instance offsets', () => {
  const seeds = new Float32Array([0, .2, .5, 1, .1, 1])
  const geometry = particleQuads(seeds)
  expect(geometry.instanceCount).toBe(0)
  expect(geometry.getAttribute('offset').array).toBe(seeds)
  expect(geometry.getAttribute('offset').count).toBe(2)
  expect([...geometry.index!.array]).toEqual([0, 2, 1, 0, 3, 2])
  expect([...geometry.getAttribute('position').array]).toEqual([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0])
  geometry.dispose()
})

test('fill each seed lane once and reject incomplete offsets', () => {
  const g = particleQuads(2, i => i / 8)
  expect([...g.getAttribute('offset').array]).toEqual([0, .125, .25, .375, .5, .625])
  expect(() => particleQuads(new Float32Array(5))).toThrow(RangeError)
  expect(() => particleQuads(1.5, () => 0)).toThrow(RangeError)
  g.dispose()
})

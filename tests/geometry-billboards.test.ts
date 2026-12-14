import { expect, test } from 'vitest'
import { billboardQuads } from '../src/geometry/billboards.js'

test('one independent phase and seed per quad, shared by all four corners', () => {
  const seen: number[] = []
  const { corners, phases, indices } = billboardQuads(2, i => {
    seen.push(i)
    return i === 0 ? 0 : .5
  }, .5)
  expect(seen).toEqual([0, 1])
  expect([...corners.slice(0, 8)]).toEqual([-1, -1, 1, -1, 1, 1, -1, 1])
  expect([...phases.slice(8)]).toEqual([.625, .5, .625, .5, .625, .5, .625, .5])
  expect(indices).toBeInstanceOf(Uint16Array)
  expect([...indices]).toEqual([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7])
})

test('avoid the reserved 16-bit restart index, even before a plume exceeds 65536 vertices', () => {
  const cloud = billboardQuads(16384, () => .5, 0)
  expect(cloud.indices).toBeInstanceOf(Uint32Array)
  expect(cloud.indices.at(-1)).toBe(65535)
  expect(cloud.phases.at(-2)).toBe(16383 / 16384)
  expect(billboardQuads(0, () => 1).indices.length).toBe(0)
  expect(() => billboardQuads(.5, () => .2)).toThrow(RangeError)
  expect(() => billboardQuads(1, () => NaN)).toThrow(RangeError)
  expect(() => billboardQuads(1, () => .5, 1.5)).toThrow(RangeError)
})

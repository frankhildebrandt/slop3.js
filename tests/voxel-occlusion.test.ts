import { expect, test } from 'vitest'
import { SectionOcclusion } from '../src/voxel/occlusion.js'

const section = new SectionOcclusion(3, new Uint8Array([0, 1]))
const full = new Uint16Array(27).fill(1)

test('separate empty, mixed and entirely hidden sections', () => {
  const air = new Uint16Array(27)
  const blocked = () => 1
  expect(section.classify(air, 0, 0, () => 0)).toBe(0)
  expect(section.classify(full, 0, 0, blocked)).toBe(0)
  expect(section.classify(full, 0, -3, () => 0)).toBe(63)
  air[22] = 1
  expect(section.classify(air, 0, 0, blocked)).toBeUndefined()
  const mixed = full.slice()
  mixed[26] = 2
  expect(section.classify(mixed, 0, 0, blocked)).toBeUndefined()
})

test('probe all signed planes and read dense caps directly when available', () => {
  const targets = [[-1, -2, 2], [3, -1, 2], [2, -2, -1], [1, -2, 3], [2, 0, 0], [2, -4, 1]]
  for (const [index, [x, y, z]] of targets.entries()) {
    expect(section.exposed(-3, (a, b, c) => Number(a !== x || b !== y || c !== z))).toBe(1 << index)
  }
  const stack = new Uint16Array(81).fill(1)
  stack[2 * 9 + 7] = 0
  expect(section.classify(stack, 27, 3, () => 1, true)).toBe(32)
  expect(section.classify(stack, 27, 3, () => 1, false)).toBe(0)
  expect(() => section.classify(full, 1, 0, () => 1)).toThrow(RangeError)
})

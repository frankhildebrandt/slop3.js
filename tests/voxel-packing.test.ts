import { expect, test } from 'vitest'
import { VoxelPacker } from '../src/voxel/packing.js'

test('split long 16-bit runs and retain independent copies', () => {
  const packer = new VoxelPacker(12)
  const source = new Uint16Array(70000).fill(65535)
  const saved = packer.pack(source)
  source.fill(3)
  expect(saved.packed).toBe(true)
  expect([...saved.data]).toEqual([65535, 65535, 65535, 4465])
  const restored = packer.unpack(saved)
  expect(restored.every(x => x === 65535)).toBe(true)
  restored.fill(2)
  expect(packer.unpack(saved)[0]).toBe(65535)
})

test('preserve empty headroom, fall back to raw data and reject invalid run lengths', () => {
  const codec = new VoxelPacker(2)
  const source = new Uint16Array([7, 7, 7, 7, 9, 0, 0])
  const raw = codec.pack(source, 5)
  expect(raw.packed).toBe(false)
  expect(raw.data).toHaveLength(5)
  expect(codec.unpack(raw)).toEqual(source)
  expect(codec.unpack(codec.pack(source, 4))).toEqual(new Uint16Array([7, 7, 7, 7, 0, 0, 0]))
  expect(codec.unpack(codec.pack(source, 0))).toEqual(new Uint16Array(7))
  expect(() => codec.pack(source, 8)).toThrow(RangeError)
  for (const data of [[2], [7, 0], [2, 9]]) {
    expect(() => codec.unpack({ capacity: 6, packed: true, data: new Uint16Array(data) })).toThrow(RangeError)
  }
})

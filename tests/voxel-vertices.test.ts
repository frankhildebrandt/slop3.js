import { expect, test } from 'vitest'
import { VoxelVertices, type VoxelSurface } from '../src/voxel/vertices.js'

function surface(): VoxelSurface {
  return {
    positions: new Float32Array([-.125, 1, .625, 1, 0, 0]),
    normals: new Int8Array([-1, 0, 1, -128, 127, -7]),
    colors: new Uint8Array([5, 20, 255, 255, 0, 120]),
    uv: new Float32Array([.1, .75, 1, 0]),
  }
}

test('the CPU record uses the exact byte offsets and signed fields read by WGSL', () => {
  const vertices = new VoxelVertices(16)
  const input = { ...surface(), skylight: new Uint8Array([128, 0]) }
  const words = vertices.pack(input, -5008, -304, 4992)
  const floats = new Float32Array(words.buffer)
  expect(vertices.byteStride).toBe(32)
  expect(words.byteLength).toBe(64)
  for (let i = 0; i < 2; i++) {
    const w = i * 8
    expect(floats.slice(w, w + 3)).toEqual(input.positions.slice(3 * i, 3 * i + 3))
    expect(floats.slice(w + 4, w + 6)).toEqual(input.uv.slice(2 * i, 2 * i + 2))
    expect([0, 10, 20].map(shift => (words[w + 3] << (22 - shift) >> 22) * 16)).toEqual([-5008, -304, 4992])
  }
  expect(words[6]).toBe(0x0100ff)
  expect(words[7]).toBe(0x80ff1405)
  expect(words[14]).toBe(0xf97f80)
  expect(words[15]).toBe(0x007800ff)
})

test('a custom section size drives both the encoder and matching shader, including both signed limits', () => {
  const vertices = new VoxelVertices(24)
  const words = vertices.pack(surface(), -512 * 24, 0, 511 * 24)
  expect(words[3]).toBe(512 | 511 << 20)
  expect(words[7]).toBe(0xffff1405)
  expect(vertices.wgsl).toContain('struct Vertex')
  expect(vertices.wgsl).toContain('extractBits(v.origin, 20u, 10u))) * 24.0;')
  expect(vertices.wgsl).toContain('extractBits(v.normal, 16u, 8u)')
})

test.each([0, -1, .5, NaN, Infinity, 16_777_217])('rejects invalid section size %s', size => {
  expect(() => new VoxelVertices(size)).toThrow(/Section size/)
})

test('only aligned world origins that can round-trip through the signed bitfields are accepted', () => {
  const vertices = new VoxelVertices(16)
  expect(() => vertices.pack(surface(), 1, 0, 0)).toThrow(/Section origin/)
  expect(() => vertices.pack(surface(), 0, -513 * 16, 0)).toThrow(/Section origin/)
  expect(() => vertices.pack(surface(), 0, 0, 512 * 16)).toThrow(/Section origin/)
})

test('rejects incomplete or mismatched attributes before packing', () => {
  const vertices = new VoxelVertices(16)
  const pack = (patch: Partial<VoxelSurface>) => vertices.pack({ ...surface(), ...patch }, 0, 0, 0)
  expect(() => pack({ positions: new Float32Array(0) })).toThrow(/positions/)
  expect(() => pack({ positions: new Float32Array(4) })).toThrow(/positions/)
  expect(() => pack({ normals: new Int8Array(3) })).toThrow(/normal/)
  expect(() => pack({ colors: new Uint8Array(0) })).toThrow(/color/)
  expect(() => pack({ uv: new Float32Array(3) })).toThrow(/UV/)
  expect(() => pack({ skylight: new Uint8Array(1) })).toThrow(/skylight/)
})

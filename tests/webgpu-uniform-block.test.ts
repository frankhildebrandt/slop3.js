import { expect, test } from 'vitest'
import { uniformLayout } from '../src/webgpu/uniform-block.js'

test('the WGSL field order matches the bytes written for each independent frame', () => {
  const layout = uniformLayout('Frame', { matrices: ['clip', 'view'], vectors: ['sun', 'eye'] })
  expect(layout.wgsl.replace(/\s+/g, ' ')).toBe('struct Frame { clip: mat4x4f, view: mat4x4f, sun: vec4f, eye: vec4f, }')
  expect(layout.byteLength).toBe(160)
  const frame = layout.create(), other = layout.create()
  const matrix = Float64Array.from({ length: 16 }, (_, i) => i + .1)
  frame.set('eye', 7, 8, 9, 1)
  frame.matrix('view', matrix)
  frame.set('sun', 1, 2, 3, 4)
  expect(frame.data).toEqual(new Float32Array([...new Float32Array(16), ...matrix, 1, 2, 3, 4, 7, 8, 9, 1]))
  expect(other.data).toEqual(new Float32Array(40))
})

test('bad names, collisions and empty structs fail before a shader is created', () => {
  for (const name of ['', '3pos', 'a,b', '_', '__tmp', 'fn', 'with space']) {
    expect(() => uniformLayout(name, { vectors: ['color'] })).toThrow(RangeError)
    expect(() => uniformLayout('Frame', { vectors: [name] })).toThrow(RangeError)
  }
  expect(() => uniformLayout('Frame', {})).toThrow(RangeError)
  expect(() => uniformLayout('Frame', { vectors: ['a', 'a'] })).toThrow(RangeError)
  expect(() => uniformLayout('Frame', { matrices: ['a'], vectors: ['a'] })).toThrow(RangeError)
})

test('invalid writes cannot corrupt a neighboring field', () => {
  const frame = uniformLayout('Frame', { matrices: ['view'], vectors: ['eye'] }).create()
  frame.set('eye', 1, 2, 3, 4)
  for (const length of [15, 17]) expect(() => frame.matrix('view', new Float32Array(length))).toThrow(RangeError)
  // @ts-expect-error A vector field cannot accept a matrix.
  expect(() => frame.matrix('eye', new Float32Array(16).fill(1))).toThrow(RangeError)
  // @ts-expect-error A matrix field cannot accept a vector.
  expect(() => frame.set('view', 1, 2, 3, 4)).toThrow(RangeError)
  expect(frame.data).toEqual(new Float32Array([...new Float32Array(16), 1, 2, 3, 4]))
  expect(uniformLayout('Tint', { vectors: ['color'] }).byteLength).toBe(16)
  expect(uniformLayout('Transform', { matrices: ['world'] }).byteLength).toBe(64)
})

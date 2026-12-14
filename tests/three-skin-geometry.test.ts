import { expect, test } from 'vitest'
import { skinGeometry } from '../src/three/skin-geometry.js'

const corner = {
  positions: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1],
  uvs: [0, 0, .5, 0, .5, 1, 1, 0, .5, 1, 0, 0],
  indices: [0, 1, 2, 3, 4, 5],
  skinIndices: Array(6).fill([0, 1, 0, 0]).flat(),
  skinWeights: Array(6).fill([.75, .25, 0, 0]).flat(),
}

test('the skin keeps distinct UVs but shares unit normals across the declared seam', () => {
  const mesh = skinGeometry({ ...corner, seams: [0, 3], colors: Array(18).fill(.4) })
  const { skinIndex, skinWeight, normal, uv, color } = mesh.attributes
  expect(skinIndex.array).toBeInstanceOf(Uint16Array)
  expect(skinWeight.getY(2)).toBe(.25)
  expect(color.getY(1)).toBeCloseTo(.4)
  expect(mesh.index?.count).toBe(6)
  expect([uv.getX(0), uv.getX(3)]).toEqual([0, 1])
  for (const i of [0, 3]) {
    expect(normal.getX(i)).toBeCloseTo(Math.SQRT1_2)
    expect(normal.getZ(i)).toBeCloseTo(Math.SQRT1_2)
  }
  expect(normal.getX(4)).toBe(1)
  mesh.dispose()
})

test('typed inputs can be reused after construction without changing the mesh', () => {
  const positions = Float32Array.from(corner.positions), indices = Uint16Array.from(corner.indices)
  const mesh = skinGeometry({ ...corner, positions, indices })
  positions.fill(42)
  indices.fill(0)
  expect(mesh.getAttribute('position').getX(0)).toBe(0)
  expect(mesh.index?.getX(1)).toBe(1)
  expect(mesh.getAttribute('color')).toBeUndefined()
  mesh.dispose()
})

test('rejects incomplete records, out-of-range indices and unnormalized weights before upload', () => {
  for (const fields of [
    { uvs: [] }, { skinIndices: [] }, { skinWeights: [] }, { colors: [0] },
    { indices: [0, 1] }, { indices: [0, 1, 6] }, { seams: [1] }, { seams: [0, -1] },
    { skinIndices: new Uint32Array(24).fill(65536) }, { skinWeights: new Float32Array(24).fill(.4) },
    { skinWeights: new Float32Array(24).fill(NaN) }, { skinWeights: Array(6).fill([1.2, -.2, 0, 0]).flat() },
  ]) {
    expect(() => skinGeometry({ ...corner, ...fields })).toThrow(RangeError)
  }
})

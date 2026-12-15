import { expect, test } from 'vitest'
import { FaceMask } from '../src/voxel/face-mask.js'

test('block only interiors, without wrapping lanes at section edges', () => {
  const faces = new FaceMask(3)
  const solid = new Uint8Array([0, 1])
  const cells = new Uint16Array(27).fill(1)
  expect(faces.visible(cells, 13, 13, solid)).toBe(0)
  expect(faces.visible(cells, 0, 0, solid)).toBe(1 | 4 | 32)
  expect(faces.visible(cells, 26, 26, solid)).toBe(2 | 8 | 16)
  cells[14] = 2
  expect(faces.visible(cells, 13, 13, solid)).toBe(2)
  expect(faces.visible(cells, 13, 13, new Uint8Array([0, 0, 1]))).toBe(61)
  expect(faces.edges[13]).toBe(0)
})

test('keep individual faces for custom shapes, including a unit section and a nonzero offset', () => {
  const solid = new Uint8Array([0, 1])
  expect(new FaceMask(1).edges[0]).toBe(63)
  const mask = new FaceMask(3)
  const cells = new Uint16Array(54).fill(1)
  for (const [face, delta] of [-1, 1, -3, 3, 9, -9].entries()) {
    cells[40 + delta] = 0
    expect(mask.visible(cells, 40, 13, solid, 16)).toBe(16 | (1 << face))
    cells[40 + delta] = 1
  }
})

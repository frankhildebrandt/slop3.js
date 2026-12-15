import { expect, test } from 'vitest'
import { visibleLayers } from '../src/voxel/layers.js'

const solid = new Uint8Array([0, 1])

test('trim dense sky and retain both sides of signed edits next to untouched stone', () => {
  const data = new Uint16Array(24)
  expect(visibleLayers(2, -6, solid, data)).toEqual([])
  data[8] = 1
  expect(visibleLayers(2, -6, solid, data)).toEqual([0, 1])
  const center = { data, sections: new Map([[-3, 1], [9, 1]]) }
  expect(visibleLayers(2, -6, solid, center)).toEqual([-3, -2, -1, 0, 1, 9])
})

test('include sparse neighbour edits and the full height of a submerged cliff', () => {
  const data = new Uint16Array(8).fill(1)
  const deep = { data, sections: new Map(), floor: new Int16Array(4).fill(-5) }
  const coast = { data, sections: new Map([[-5, 1], [7, 1]]), floor: new Int16Array(4).fill(-2) }
  expect(visibleLayers(2, -12, solid, deep, [undefined, coast])).toEqual([-5, -3, -2, -1, 0])
  expect(visibleLayers(2, -12, solid, deep, [data])).toEqual([-3, -2, -1, 0])
  expect(visibleLayers(2, -12, solid, deep)).toEqual([-3, 0])
  expect(() => visibleLayers(0, 0, solid, deep)).toThrow(RangeError)
})

test('a surface starting at the lower world limit has no implicit layer below it', () => {
  expect(visibleLayers(4, 0, solid, { data: new Uint16Array(64), sections: new Map() })).toEqual([])
})

import { expect, test } from 'vitest'
import { stitchEdge } from '../src/terrain/skirts.js'

const edge = [{ x: 2, y: 1, z: 0, color: 9 }, { x: 2, y: 5, z: 2, color: 6 }, { x: 2, y: 5, z: 4, color: 0 }]

test('bridge an inclined edge down and up to its direct neighbours while retaining corner attributes', () => {
  const walls: number[][] = []
  stitchEdge(edge, { span: 4, step: 2 }, cell => ({ height: [0, 6, 5, 5][cell], id: cell }),
    (quad, { id }) => walls.push([id, ...quad.map(p => p.y), ...quad.map(p => p.z), quad[0].color]))
  expect(walls).toEqual([[0, 0, 0, 3, 1, 0, 1, 1, 0, 9], [1, 3, 5, 6, 6, 1, 2, 2, 1, 9]])
})

test('walk a strided edge, leave edited cells open and reject incomplete segments', () => {
  const row = edge.flatMap(p => [edge[0], p])
  const samples: number[] = []
  const path = { span: 4, step: 2, start: 1, stride: 2 }
  stitchEdge(row, path, t => t === 3 ? { height: 4 } : undefined, quad => samples.push(quad[0].z))
  expect(samples).toEqual([3])
  expect(() => stitchEdge(row.slice(0, 5), path, () => undefined, () => {})).toThrow(RangeError)
  expect(() => stitchEdge(row, path, () => ({ height: NaN }), () => {})).toThrow(RangeError)
})

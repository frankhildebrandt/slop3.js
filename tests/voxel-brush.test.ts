import { expect, test } from 'vitest'
import { VoxelBrush } from '../src/voxel/brush.js'

test('clip a reversed box to inclusive limits and ignore writes beyond the brush', () => {
  const calls: number[][] = []
  class Brush extends VoxelBrush {
    protected paint(x: number, y: number, z: number, block: number) { calls.push([x, y, z, block]) }
  }
  const brush = new Brush([-1, 0, 0], [1, 3, 0])
  brush.place({ stamp: b => b.fill([10, 0, 2], [-10, -1, 0], 7) })
  brush.write(4, 0, 0, 2)
  expect(calls).toEqual([[-1, 0, 0, 7], [0, 0, 0, 7], [1, 0, 0, 7]])
  expect(() => brush.write(.5, 0, 0, 0)).toThrow(RangeError)
})

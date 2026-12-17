import { expect, test } from 'vitest'
import { CaveVolume, caveTube } from '../src/voxel/caves.js'

import { VoxelBrush } from '../src/voxel/brush.js'

test('two passes clip chamber air and liquid to floor, roof and column boundaries', () => {
  const values = new Map<number, number>()
  class Brush extends VoxelBrush {
    protected paint(_x: number, y: number, _z: number, id: number) { values.set(y, id) }
  }
  const brush = new Brush([3, -5, 1], [3, 5, 1])
  const chamber = new CaveVolume([3, 0, 1], [4, 5, 4], 20, -2, { level: 0, block: 6 })
  chamber.stamp(brush, () => 2)
  chamber.stamp(brush, () => 2, true)
  expect([...values]).toEqual([[-2, 6], [-1, 6], [0, 6], [1, 0], [2, 0]])
  expect(caveTube([0, 0, 0], [0, 0, 0], 1, 2)).toHaveLength(1)
  expect(caveTube([0, 0, 0], [9, 0, 0], 1, 2)[2].center).toEqual([4.5, 0, 2])
})

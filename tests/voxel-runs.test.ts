import { expect, test } from 'vitest'
import { packRuns, runBlock, runCells, RunLayout } from '../src/voxel/runs.js'

test('coalesce adjacent writes, handle negative seams, select a face and keep the last write', () => {
  const tiles = packRuns([[[-2, 0, 0], 7], [[-1, 0, 0], 7], [[-1, 0, 0], 2], [[-1, 0, 0], 7], [[0, 0, 0], 0]])
  expect([...tiles[0].runs]).toEqual([30, 2, 7])
  expect(runBlock(tiles[0], [-1, 0, 0])).toBe(7)
  const encode = (x: number) => x
  const layout = new RunLayout(tiles, encode, x => [x, 0, 0])
  expect(layout.get(0)).toBeUndefined()
  expect([...layout]).toEqual([[-2, 7], [-1, 7]])
  expect([...runCells(encode, tiles[0], undefined, 0, -1)]).toEqual([[-1, 7]])
  expect(() => packRuns([[[0, 0, 0], 65536]])).toThrow()
})

test('retain erasures and 16-bit ids when a tile switches to dense storage', () => {
  function* writes(): IterableIterator<[[number, number, number], number]> {
    for (let i = 0; i < 32 ** 3; i++) yield [[i % 32, Math.floor(i / 1024), Math.floor(i / 32) % 32], 65535]
    yield [[1, 0, 0], 0]
  }
  const [tile] = packRuns(writes())
  expect([...tile.runs]).toEqual([0, 1, 65535, 2, 32766, 65535])
  expect(runBlock(tile, [1, 0, 0])).toBeUndefined()
  for (const axis of [0,1,2]) {
    const cells = [...runCells((x,y,z) => [x,y,z][axis], tile, undefined, axis, 31)]
    expect(cells).toHaveLength(1024)
    expect(cells.every(([edge, id]) => edge === 31 && id === 65535)).toBe(true)
  }
})

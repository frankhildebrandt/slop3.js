import { expect, test } from 'vitest'
import { TileUpdates } from '../src/terrain/tiles.js'

test('coalesce overlapping edits into partial draw tiles with stable row-local slots', () => {
  const tiles = new TileUpdates<string>(5, 3, 2)
  tiles.queue(4, 2, 1)
  tiles.queue(3, 2, 0)
  const built: string[] = [], sent: number[] = []
  tiles.flush((x, z) => {
    built.push([x, z].join(','))
    return 'land'
  }, tile => sent.push(tile))
  expect(built).toEqual(['3,1', '4,1', '3,2', '4,2'])
  expect(sent).toEqual([1, 2, 4, 5])
  const slots: unknown[] = []
  tiles.forTile(2, (index, slot, patch) => slots.push([index, slot, patch]))
  expect(slots).toEqual([[4, 0, undefined], [9, 2, 'land']])
})

test('resume with unfinished uploads first, skip resident cells and publish removals', () => {
  const tiles = new TileUpdates<number>(4, 1, 2)
  const log: string[] = []
  let budget = 1
  const draw = (id: number) => log.push('tile ' + id)
  const build = (x: number) => { log.push('cell ' + x); return x }
  tiles.queue(1, 0, 1, Uint8Array.of(0, 1, 0, 0))
  tiles.flush(build, draw, () => budget-- > 0)
  expect(log).toEqual(['cell 0'])
  tiles.flush(build, draw)
  expect(log).toEqual(['cell 0', 'tile 0', 'cell 2', 'tile 1'])
  tiles.queue(1, 0, 1, Uint8Array.of(1, 1, 0, 0))
  tiles.flush(x => x ? x : undefined, draw)
  expect(log.slice(4)).toEqual(['tile 0'])
})

test('reject inconsistent layouts and retry a failed upload without rebuilding', () => {
  const tiles = new TileUpdates<string>(2, 2, 1)
  tiles.queue(1, 0)
  expect(() => tiles.flush(() => 'ok', () => { throw new Error('busy') })).toThrow('busy')
  const pending: number[] = []
  tiles.flush(() => { throw new Error('extra build') }, id => pending.push(id))
  expect(pending).toEqual([1])
  expect(() => new TileUpdates(2, 2, 0)).toThrow(RangeError)
  expect(() => tiles.queue(0, 0, 0, new Uint8Array(0))).toThrow(RangeError)
  expect(() => tiles.queue(.5, 0)).toThrow(RangeError)
  expect(() => tiles.forTile(-1, () => {})).toThrow(RangeError)
})

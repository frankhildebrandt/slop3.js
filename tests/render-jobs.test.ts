import { expect, test } from 'vitest'
import { TileJobs } from '../src/render/jobs.js'

test('pick by tile center in three dimensions with one job in flight and a dispatch interval', () => {
  const jobs = new TileJobs(8, .25)
  jobs.mark('high', [0, 1, 0])
  jobs.mark('west', [-1, 0, 0])
  jobs.mark('east', [0, 0, 0])
  const first = jobs.next(0, [-1, 4, 4])!
  expect(first.key).toBe('west')
  expect(jobs.next(1, [0, 0, 0])).toBeUndefined()
  expect(jobs.finish(first.revision)).toBe('west')
  expect(jobs.next(.24, [4, 12, 4])).toBeUndefined()
  expect(jobs.next(.25, [4, 12, 4])!.key).toBe('high')
  expect([...jobs.keys()]).toEqual(['high', 'east'])
})

test('discard an outdated reply while retaining edits, ignoring unrelated and duplicate replies', () => {
  const queue = new TileJobs(2, 0)
  const point = [0, 0, 0] as const
  queue.mark('tile', point)
  const old = queue.next(0, point)!
  queue.mark('tile', point)
  queue.mark('tile', point)
  expect(queue.finish(old.revision)).toBeUndefined()
  const current = queue.next(0, point)!
  expect(current.revision).toBeGreaterThan(old.revision)
  expect(queue.finish(old.revision)).toBeUndefined()
  expect(queue.next(1, point)).toBeUndefined()
  expect(queue.finish(current.revision)).toBe('tile')
  expect(queue.finish(current.revision)).toBeUndefined()
  expect(queue.next(2, point)).toBeUndefined()
})

test('forget unloaded tiles and clear the worker on a scene change without recycling revisions', () => {
  const jobs = new TileJobs(1, 1)
  const origin = [0, 0, 0] as const
  jobs.mark('tile', origin)
  const gone = jobs.next(0, origin)!
  jobs.remove('tile')
  expect(jobs.finish(gone.revision)).toBeUndefined()
  jobs.mark('tile', origin)
  const previous = jobs.next(1, origin)!
  jobs.clear()
  jobs.mark('tile', origin)
  const next = jobs.next(0, origin)!
  expect(jobs.finish(previous.revision)).toBeUndefined()
  expect(jobs.finish(next.revision)).toBe('tile')
  expect(() => new TileJobs(0, 1)).toThrow(RangeError)
  expect(() => new TileJobs(2, -1)).toThrow(RangeError)
})

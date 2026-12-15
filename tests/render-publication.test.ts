import { expect, test } from 'vitest'
import { Publication } from '../src/render/publication.js'

test('publish overlapping groups together in stable order when their revisions match', () => {
  const a = { revision: 0 }, b = { revision: 0 }, c = { revision: 0 }
  const log: number[] = []
  const queue = new Publication<typeof a, number>((_, value) => log.push(value))
  queue.join([a, b])
  queue.join([c, b])
  expect(queue.waiting(a)).toBe(true)
  queue.accept(b, 0, 2)
  a.revision++
  queue.accept(a, 0, 99)
  queue.accept(c, 0, 3)
  expect(log).toEqual([])
  queue.accept(a, 1, 1)
  expect(log).toEqual([3, 2, 1])
  expect(queue.waiting(b)).toBe(false)
})

test('late arrivals never undo an accepted result and unloading releases the rest', () => {
  const a = { revision: 2 }, b = { revision: 0 }
  const log: string[] = []
  const queue = new Publication<typeof a, string>((_, v) => log.push(v))
  queue.join([a, a])
  expect(queue.waiting(a)).toBe(false)
  queue.accept(a, 1, 'obsolete')
  queue.join([a, b])
  queue.accept(a, 2, 'latest')
  queue.accept(a, 0, 'stale')
  queue.unload(b)
  expect(log).toEqual(['latest'])
})

test('a callback may begin the next batch after the previous batch was removed', () => {
  const a = { revision: 0 }, b = { revision: 0 }
  const queue: Publication<typeof a, number> = new Publication((key) => {
    if (key === a) queue.join([a, b])
  })
  queue.join([a, b])
  queue.accept(a, 0, 1)
  queue.accept(b, 0, 2)
  expect(queue.waiting(b)).toBe(true)
})

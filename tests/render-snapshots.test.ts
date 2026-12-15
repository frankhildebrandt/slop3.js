import { expect, test } from 'vitest'
import { SnapshotSender, SnapshotReceiver } from '../src/render/snapshots.js'

test('preserve order and holes, transferring each unseen immutable revision once', () => {
  const sender = new SnapshotSender(2, 10)
  const receiver = new SnapshotReceiver<Uint8Array>()
  const load = (revision: number) => new Uint8Array([revision])
  const first = sender.prepare([1, undefined, 1, 2], load, a => [a.buffer])
  expect(first.buffers).toHaveLength(2)
  const data = receiver.resolve(structuredClone(first, { transfer: first.buffers }))
  expect(data[0]).toBe(data[2])
  expect(data[1]).toBeUndefined()
  expect(first.buffers[0].byteLength).toBe(0)
  const second = sender.prepare([1, 3], load, a => [a.buffer])
  expect(second.release).toEqual([2])
  expect(second.buffers).toHaveLength(1)
  expect(receiver.resolve(second).map(a => a![0])).toEqual([1, 3])
  expect(() => receiver.resolve({ snapshots: [{ revision: 2 }], release: [] })).toThrow(/snapshot/i)
})

test('retry failed preparation, deduplicate backing buffers and release oversized values after delivery', () => {
  const sender = new SnapshotSender(2, 1)
  const reader = new SnapshotReceiver<Uint16Array>()
  const transfer = (a: Uint16Array<ArrayBuffer>) => [a.buffer, a.buffer]
  expect(() => sender.prepare([1, 2], revision => {
    if (revision === 2) throw new Error('unloaded')
    return new Uint16Array([revision])
  }, transfer)).toThrow('unloaded')
  const retry = sender.prepare([1, 1], revision => new Uint16Array([revision]), transfer)
  expect(retry.buffers).toHaveLength(1)
  expect(retry.release).toEqual([1])
  expect(reader.resolve(retry).map(a => a![0])).toEqual([1, 1])
  expect(() => reader.resolve({ snapshots: [{ revision: 1 }], release: [] })).toThrow()
})

test('projects a source window directly and reloads only evicted revisions', () => {
  const sender = new SnapshotSender(2, 8)
  type Row = { key: number } | undefined
  const a = { key: 7 }, b = { key: 9 }, c = { key: 12 }
  let loads = 0
  const send = (...rows: Row[]) => sender.prepareFrom(rows, row => row?.key, (row, i) => {
    expect(row).toBe(rows[i])
    loads++
    return new Uint8Array([row!.key])
  }, value => [value.buffer])
  send(a,b)
  const hit = send(b,a,undefined)
  expect(hit.snapshots).toEqual([{ revision: 9 }, { revision: 7 }, undefined])
  expect(hit.buffers).toHaveLength(0)
  expect(loads).toBe(2)
  expect(send(c,a,c).release).toEqual([9])
  expect(send(b).buffers).toHaveLength(1)
  expect(loads).toBe(4)
})

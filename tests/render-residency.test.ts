import { expect, test } from 'vitest'
import { Residency, applyResidency } from '../src/render/residency.js'

const key = (v: { name: string }) => v.name
const a = { name: 'a', revision: 1 }, b = { name: 'b', revision: 1 }

test('only changed revisions cross the channel, and reentering after eviction sends a fresh copy', () => {
  const sender = new Residency()
  const values = new Map<string, Uint8Array>()
  const sync = (items: typeof a[]) => {
    const delta = sender.prepare(items, key, v => Uint8Array.of(v.revision), v => [v.buffer, v.buffer])
    const { keep, entries } = structuredClone(delta, { transfer: delta.buffers })
    applyResidency(values, keep, entries)
    return entries.length
  }
  expect(sync([a, b])).toBe(2)
  expect(sync([b, a])).toBe(0)
  expect(sync([{ ...b, revision: 2 }])).toBe(1)
  expect(values.has('a')).toBe(false)
  expect(values.get('b')![0]).toBe(2)
  expect(sync([a])).toBe(1)
  sender.clear()
  expect(sync([a])).toBe(1)
})

test('missing snapshots evict stale data and a failed projection cannot advance residency', () => {
  const sender = new Residency()
  const newer = { name: 'a', revision: 2 }
  sender.prepare([a], key, () => a)
  expect(() => sender.prepare([newer, b], key, v => {
    if (v === b) throw new Error('lost')
    return v
  })).toThrow('lost')
  expect(sender.prepare([newer], key, v => v).entries).toEqual([['a', newer]])
  expect(sender.prepare([a], key, () => undefined).keep).toEqual([])
  expect(sender.prepare([newer], key, v => v).entries).toHaveLength(1)
})

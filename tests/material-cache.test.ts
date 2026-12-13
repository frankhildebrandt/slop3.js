import { afterEach, expect, test, vi } from 'vitest'
import { compressPixels, expandPixels, TextureCache, TextureStore } from '../src/materials/cache.js'

const pixels = (size: number) => ({ color: new Uint8ClampedArray(size) })

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

test('hits preserve identity, refresh recency and evict enough old textures for larger results', () => {
  const cache = new TextureCache<ReturnType<typeof pixels>>(12)
  const bake = vi.fn(() => pixels(4))
  const first = cache.getOrCreate('first', bake)
  cache.set('second', pixels(3))
  cache.set('third', pixels(5))
  expect(cache.getOrCreate('first', bake)).toBe(first)
  expect(bake).toHaveBeenCalledOnce()
  cache.set('large', pixels(8))
  expect(cache.get('second')).toBeUndefined()
  expect(cache.get('third')).toBeUndefined()
  expect(cache.get('first')).toBe(first)
  expect(cache.bytes).toBe(12)
  cache.set('large', pixels(2))
  expect(cache.bytes).toBe(6)
  cache.clear()
  expect(cache.size).toBe(0)
  expect(cache.bytes).toBe(0)
})

test('oversize results bypass the cache and invalid replacements cannot return stale pixels', () => {
  const cache = new TextureCache(4)
  cache.set('a', pixels(2))
  cache.set('b', pixels(2))
  const large = pixels(6)
  expect(cache.getOrCreate('large', () => large)).toBe(large)
  expect(cache.size).toBe(2)
  expect(cache.set('a', large)).toBe(false)
  expect(cache.get('a')).toBeUndefined()
  expect(cache.set('empty', pixels(0))).toBe(false)
  expect(cache.get('b')).toBeDefined()
  expect(() => new TextureCache(-1)).toThrow(RangeError)
  expect(new TextureCache(0).set('disabled', pixels(1))).toBe(false)
})

test('views count the entire shared buffer once and a detached map invalidates the group', () => {
  const cache = new TextureCache(16)
  const buffer = new ArrayBuffer(16)
  const maps = { color: new Uint8ClampedArray(buffer, 0, 4), normal: new Uint8Array(buffer, 4, 4) }
  expect(cache.set('views', maps)).toBe(true)
  expect(cache.bytes).toBe(16)
  structuredClone(buffer, { transfer: [buffer] })
  expect(cache.get('views')).toBeUndefined()
  expect(cache.bytes).toBe(0)
  expect(cache.set('detached', maps)).toBe(false)
})

test('storage is optional and a denied database never prevents a fresh bake', async () => {
  const store = new TextureStore('stone', 16)
  vi.stubGlobal('indexedDB', { open: vi.fn(() => { throw new Error('denied') }) })
  expect(await store.load('v1')).toBeUndefined()
  expect(await store.save('v1', pixels(16))).toBe(false)
  await store.clear()
})

test('a late database connection closes without writing a timed-out revision', async () => {
  vi.useFakeTimers()
  const db = { close: vi.fn(), transaction: vi.fn() }
  const open = { result: db, onsuccess: () => {} }
  vi.stubGlobal('indexedDB', { open: () => open })
  const store = new TextureStore('stone', 8, 50)
  const pending = store.save('v1', pixels(8))
  await vi.advanceTimersByTimeAsync(50)
  expect(await pending).toBe(false)
  open.onsuccess()
  expect(db.close).toHaveBeenCalledOnce()
  expect(db.transaction).not.toHaveBeenCalled()
})

test('persistent reads reject damaged payloads and writes report aborted transactions', async () => {
  const record = { maps: pixels(3), bytes: 4 }
  const table = { get: () => ({ result: record }), put: () => ({ result: 'v2' }), clear: vi.fn() }
  const tx = { objectStore: () => table, oncomplete: () => {}, onabort: () => {} }
  const open = { result: { transaction: () => tx, close: vi.fn() }, onsuccess: () => {} }
  vi.stubGlobal('indexedDB', { open: () => open })
  const store = new TextureStore('stone', 8)
  const read = store.load('v1')
  open.onsuccess()
  tx.oncomplete()
  expect(await read).toBeUndefined()
  const write = store.save('v2', pixels(4))
  open.onsuccess()
  tx.onabort()
  expect(await write).toBe(false)
  expect(await store.save('v3', pixels(16))).toBe(false)
  expect(table.clear).toHaveBeenCalledOnce()
})

test('gzip keeps hidden RGB intact and validates the exact decoded layout', async () => {
  const pixels = new Uint8ClampedArray([237, 15, 67, 0, 0, 255, 128, 1])
  const packed = await compressPixels(pixels)
  expect([...await expandPixels(packed, 8)]).toEqual([...pixels])
  await expect(expandPixels(packed, 7)).rejects.toThrow()
  await expect(expandPixels(packed, 9)).rejects.toThrow()
  await expect(expandPixels(packed.slice(0, -1), 8)).rejects.toThrow()
})

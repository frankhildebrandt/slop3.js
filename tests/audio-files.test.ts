import { expect, test } from 'vitest'
import { SampleFiles } from '../src/audio/files.js'

import { afterEach, vi } from 'vitest'

afterEach(() => vi.unstubAllGlobals())

test('blocked storage falls back to HTTP, and a missing asset served as HTML is rejected', async () => {
  vi.stubGlobal('caches', { open: () => Promise.reject(new Error('blocked')) })
  vi.stubGlobal('fetch', async (url: string) => url.endsWith('hit') ? new Response(new Uint8Array([5, 6]))
    : new Response('<html>', { headers: { 'content-type': 'text/html' } }))
  const files = new SampleFiles(id => '/audio/' + id, 'v1')
  expect(new Uint8Array((await files.read('hit'))!)).toEqual(new Uint8Array([5, 6]))
  expect(await files.read('miss')).toBeUndefined()
  expect(() => new SampleFiles(id => id, 'v1', '')).toThrow(RangeError)
})

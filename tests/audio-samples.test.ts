import { expect, test } from 'vitest'
import { SampleBank } from '../src/audio/samples.js'

test('multiple voices share one decode, while a failed decode leaves the queue usable', async () => {
  let count = 0
  const files = { read: async () => new ArrayBuffer(4) }
  const bank = new SampleBank(files)
  expect(await bank.load('a')).toBeUndefined()
  bank.activate({ async decodeAudioData() {
    if (++count === 1) throw Error('bad audio')
    return { duration: .1 }
  } } as unknown as AudioContext)
  const bad = bank.load('a')
  const good = bank.load('b')
  expect(bank.load('b')).toBe(good)
  expect(await bad).toBeUndefined()
  expect((await good)?.duration).toBe(.1)
  expect(await bank.load('a')).toBeUndefined()
  expect(count).toBe(2)
  expect(bank.diagnostics).toEqual({ cached: 0, decoded: 1, pending: 0, voices: 0 })
})

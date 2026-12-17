import { expect, test } from 'vitest'
import { NetworkStats, utf8Length } from '../src/simulation/traffic.js'

test('traffic counts UTF-8 bytes and ignores stale pongs', () => {
  const link = new NetworkStats()
  expect(utf8Length('a🧭ä')).toBe(7)
  const id = link.probe(5)!
  link.record('sent', '🧭')
  link.pong(id + 1, 20)
  expect(link.sample(21).latencyMs).toBeUndefined()
  link.pong(id, 25)
  expect(link.sample(40)).toMatchObject({ latencyMs: 20, total: { sent: 4 } })
  expect(link.sample(7000).latencyMs).toBeUndefined()
})

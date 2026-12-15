import { expect, test } from 'vitest'
import { Exchange } from '../src/render/exchange.js'

test('a single in-flight buffer never detaches the display and the next request recycles it', () => {
  const exchange = new Exchange<string>()
  const front = new Uint8Array(16)
  const work = exchange.begin(front, 'left')
  const reply = structuredClone(work.pixels, { transfer: [work.pixels.buffer] })
  expect(front.byteLength).toBe(16)
  expect(() => exchange.begin(front, 'right')).toThrow()
  expect(exchange.finish(work.id, reply, front)).toBe('left')
  expect(exchange.busy).toBe(false)
  expect(exchange.begin(reply, 'right').pixels).toBe(front)
})

test('stale replies cannot clear newer requests and malformed replies release their own slot', () => {
  const exchange = new Exchange<number>()
  const front = new Uint8Array(32)
  const first = exchange.begin(front, 10)
  exchange.reset()
  const second = exchange.begin(front, 20)
  expect(exchange.finish(first.id, first.pixels, front)).toBeUndefined()
  expect(exchange.busy).toBe(true)
  expect(exchange.finish(second.id, new Uint8Array(1), front)).toBeUndefined()
  expect(exchange.busy).toBe(false)
  const third = exchange.begin(front, 30)
  expect(exchange.finish(third.id, front, front)).toBeUndefined()
  expect(exchange.busy).toBe(false)
})

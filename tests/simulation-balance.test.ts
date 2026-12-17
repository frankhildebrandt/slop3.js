import { expect, test } from 'vitest'
import { Balance } from '../src/simulation/balance.js'

test('credit and debit whole quantities atomically, recording only successful changes', () => {
  const stock = new Balance(10, 4)
  expect(stock.credit(6)).toBe(true)
  expect(stock.credit(1)).toBe(false)
  expect(stock.debit(10.5)).toBe(false)
  expect(stock.debit(-1)).toBe(false)
  expect(stock.debit(11)).toBe(false)
  expect(stock.debit(10)).toBe(true)
  expect(stock.balance).toBe(0)
  expect(stock.revision).toBe(2)
  expect(() => new Balance(100, 101)).toThrow(RangeError)
})

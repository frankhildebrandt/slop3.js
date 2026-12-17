import { expect, test } from 'vitest'
import { ThreatTable } from '../src/simulation/threat.js'

test('a lead threshold stabilizes ranking while a timed override expires or is dropped', () => {
  const table = new ThreatTable<number>(1.2)
  table.add(1, 10)
  table.add(2, 11)
  expect(table.target(1, 0)).toBe(1)
  table.taunt(2, 5)
  table.add(1, 20)
  expect(table.target(1, 2)).toBe(2)
  expect(table.target(2, 5)).toBe(1)
  table.drop(2)
  expect(table.has(2)).toBe(false)
  table.clear()
  expect(table.target(undefined, 0)).toBeUndefined()
})

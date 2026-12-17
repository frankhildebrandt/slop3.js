import { expect, test } from 'vitest'
import { SlotInventory } from '../src/simulation/inventory.js'

test('stack transactions free ingredients before finding room and roll back every failure', () => {
  const box = new SlotInventory<string>(() => 4, 2)
  expect(box.add('seed', 8)).toBe(true)
  expect(box.exchange([{ id: 'seed', count: 3 }], { id: 'flour', count: 1 })).toBe(false)
  expect(box.count('seed')).toBe(8)
  const items = box.plan([{ id: 'seed', count: 4 }], { id: 'flour', count: 1 })!
  expect(box.count('seed')).toBe(8)
  box.restore(items)
  expect(box.count('seed')).toBe(4)
  expect(box.remove('seed', -1)).toBe(false)
  const other = new SlotInventory<string>(() => 1, 1)
  expect(box.move(1, 0, other)).toBe(false)
  expect(box.move(0, 0, other)).toBe(true)
  expect(other.count('flour')).toBe(1)
})

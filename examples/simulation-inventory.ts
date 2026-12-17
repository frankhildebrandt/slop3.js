import { SlotInventory } from 'slop3.js/simulation/inventory'

export function pack(items: number, cost: number) {
  const bag = new SlotInventory<string>(() => 6, 6)
  bag.add('seed', items)
  const exchanged = bag.exchange([{ id: 'seed', count: cost }], { id: 'flour', count: 1 })
  return { exchanged, slots: bag.snapshot() }
}

import { sortStacks } from 'slop3.js/simulation/stack-order'

export function compact(pinned: number, size: number) {
  const slots = [3, 1, 0, 3, 2, 0, 1, 3, 2, 1].map(id => id ? { id, count: 1 } : null)
  return sortStacks(slots, pinned, () => size, (a, b) => a - b)
}

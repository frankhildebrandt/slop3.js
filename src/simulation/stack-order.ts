import type { Slots, Stack } from './inventory.js'

/** Merge and sort the unpinned part of a slot array without touching the original stacks. */
export function sortStacks<Id>(slots: Slots<Id>, pinned: number, limit: (id: Id) => number,
  compare: (a: Id, b: Id) => number): Slots<Id> {
  const keep = slots.slice(0, pinned).map(stack => stack && { ...stack })
  const amounts = new Map<Id, number>()
  for (const stack of slots.slice(pinned)) {
    if (stack) amounts.set(stack.id, (amounts.get(stack.id) ?? 0) + stack.count)
  }
  const sorted: Stack<Id>[] = []
  for (const id of [...amounts.keys()].sort(compare)) {
    const size = limit(id)
    if (!Number.isSafeInteger(size) || size < 1) throw new RangeError('Invalid stack limit.')
    const amount = amounts.get(id)!
    if (!Number.isSafeInteger(amount) || amount < 0) throw new RangeError('Invalid item count.')
    for (let left = amount; left > 0; left -= size) sorted.push({ id, count: Math.min(size, left) })
  }
  const empty = Array<null>(Math.max(0, slots.length - keep.length - sorted.length)).fill(null)
  return [...keep, ...sorted, ...empty]
}

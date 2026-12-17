export interface Stack<Id = number> { id: Id; count: number }
export type Slots<Id = number> = Array<Stack<Id> | null>
type Limit<Id> = (id: Id) => number

const copySlots = <Id>(slots: Slots<Id>): Slots<Id> => slots.map(stack => stack ? { ...stack } : null)

/** Copy slots and pad them with empty slots up to `capacity`, so smaller saved layouts keep every stack in place. */
function fitSlots<Id>(slots: Slots<Id>, capacity: number): Slots<Id> {
  const copy = copySlots(slots)
  while (copy.length < capacity) copy.push(null)
  return copy
}

function stackInto<Id>(stackLimit: Limit<Id>, slots: Slots<Id>, { id, count }: Stack<Id>): boolean {
  const limit = stackLimit(id)
  if (!Number.isSafeInteger(limit) || limit < 1 || !Number.isSafeInteger(count) || count < 0) return false
  for (const stack of slots) {
    if (stack?.id !== id) continue
    const amount = Math.min(count, limit - stack.count)
    stack.count += amount
    count -= amount
    if (!count) return true
  }
  for (let index = 0; index < slots.length && count > 0; index++) {
    if (slots[index]) continue
    const amount = Math.min(count, limit)
    slots[index] = { id, count: amount }
    count -= amount
  }
  return count === 0
}

function takeFrom<Id>(slots: Slots<Id>, { id, count }: Stack<Id>): boolean {
  if (!Number.isSafeInteger(count) || count < 0) return false
  for (let index = 0; index < slots.length && count > 0; index++) {
    const stack = slots[index]
    if (stack?.id !== id) continue
    const amount = Math.min(count, stack.count)
    stack.count -= amount
    count -= amount
    if (stack.count === 0) slots[index] = null
  }
  return count === 0
}

/** Atomic stack exchanges with per-item limits and padded snapshots. */
export class SlotInventory<Id = number> {
  slots: Slots<Id>

  constructor(private readonly limit: Limit<Id>, private readonly capacity: number, slots: Slots<Id> = []) {
    if (!Number.isSafeInteger(capacity) || capacity < 0) throw new RangeError('Invalid slot count.')
    this.slots = fitSlots(slots, capacity)
  }

  snapshot(): Slots<Id> { return copySlots(this.slots) }
  restore(slots: Slots<Id>) { this.slots = fitSlots(slots, this.capacity) }

  count(id: Id): number {
    return this.slots.reduce((sum, stack) => sum + (stack?.id === id ? stack.count : 0), 0)
  }

  add(id: Id, count: number): boolean {
    return this.exchange([], { id, count })
  }

  /** Take `count` of item `id` from wherever it lies, all or nothing. */
  remove(id: Id, count: number): boolean {
    const slots = this.snapshot()
    if (!takeFrom(slots, { id, count })) return false
    this.slots = slots
    return true
  }

  consume(slot: number, id: Id): boolean {
    const stack = this.slots[slot]
    if (stack?.id !== id) return false
    if (--stack.count === 0) this.slots[slot] = null
    return true
  }

  move(from: number, to: number, destination: SlotInventory<Id> = this): boolean {
    const source = this.slots[from]
    if (!source || (this === destination && from === to) || !Number.isInteger(to) || to < 0 || to >= destination.slots.length) return false
    const target = destination.slots[to]
    if (target?.id === source.id && destination.limit(source.id) > 1) {
      const amount = Math.min(source.count, destination.limit(source.id) - target.count)
      if (amount <= 0) return false
      target.count += amount
      source.count -= amount
      if (!source.count) this.slots[from] = null
      return true
    }
    if (source.count > destination.limit(source.id) || (target && target.count > this.limit(target.id))) return false
    this.slots[from] = target
    destination.slots[to] = source
    return true
  }

  /** Evaluate the complete exchange after ingredients release their slots. */
  plan(ingredients: readonly Stack<Id>[], output: Stack<Id>, ...additionalOutputs: Stack<Id>[]): Slots<Id> | null {
    const slots = this.snapshot()
    for (const ingredient of ingredients) {
      if (!takeFrom(slots, ingredient)) return null
    }
    return stackInto(this.limit, slots, output) && additionalOutputs.every(stack => stackInto(this.limit, slots, stack)) ? slots : null
  }

  exchange(ingredients: readonly Stack<Id>[], output: Stack<Id>): boolean {
    const result = this.plan(ingredients, output)
    if (!result) return false
    this.slots = result
    return true
  }
}

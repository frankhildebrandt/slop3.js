/** Retain CPU results in access order. Account for payload bytes rather than guessing JS object sizes. */
export class BudgetCache<K, V> {
  private readonly items = new Map<K, { value: V, bytes: number }>()
  private allocated = 0

  constructor(private readonly capacity: number, private readonly limit: number) {
    if (!Number.isSafeInteger(capacity) || capacity < 1 || !Number.isSafeInteger(limit) || limit < 0) {
      throw new RangeError('Expected positive capacity and a nonnegative byte limit.')
    }
  }

  get size() { return this.items.size }
  get bytes() { return this.allocated }

  get(key: K) {
    const item = this.items.get(key)
    if (!item) return
    this.items.delete(key)
    this.items.set(key, item)
    return item.value
  }

  delete(key: K) {
    const item = this.items.get(key)
    if (!item) return
    this.allocated -= item.bytes
    this.items.delete(key)
  }

  set(key: K, value: V, bytes: number) {
    if (!Number.isSafeInteger(bytes) || bytes < 0) throw new RangeError('Expected a nonnegative byte count.')
    if (bytes > this.limit) return false
    this.delete(key)
    while (this.size >= this.capacity || this.allocated + bytes > this.limit) this.delete(this.items.keys().next().value!)
    this.items.set(key, { value, bytes })
    this.allocated += bytes
    return true
  }
}

/** Held buttons and unconsumed edges for fixed-step input. */
export class Buttons<Key extends string = string> {
  private readonly down = new Set<Key>()
  private readonly pending = new Map<Key, boolean>()

  /** Return true only on an up-to-down transition. The last tap determines the modifier. */
  press(key: Key, modified = false) {
    if (this.down.has(key)) return false
    this.down.add(key)
    this.pending.set(key, modified)
    return true
  }

  release(key: Key) { this.down.delete(key) }
  has(key: Key) { return this.down.has(key) }
  axis(positive: Key, negative: Key) { return Number(this.has(positive)) - Number(this.has(negative)) }

  /** Consume the most recent press without changing whether the button is still held. */
  take(key: Key) {
    const modified = this.pending.get(key)
    this.pending.delete(key)
    return { pressed: modified !== undefined, held: this.has(key), modified: modified ?? false }
  }

  clear() {
    this.down.clear()
    this.pending.clear()
  }
}

/** Pair successive timestamps in milliseconds without reusing the second tap. */
export class DoubleTap {
  private last?: number

  constructor(private readonly interval: number) {}

  press(time: number) {
    const previous = this.last
    const pair = previous !== undefined && time >= previous && time - previous <= this.interval
    this.last = pair ? undefined : time
    return pair
  }

  reset() { this.last = undefined }
}

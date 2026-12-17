/** A draining resource with optional periodic consequences while empty. All durations use seconds. */
export class DepletingMeter {
  private elapsed = 0

  constructor(readonly capacity: number, readonly lifetime: number, readonly interval: number, public value = capacity) {
    if (![capacity, lifetime, interval].every(n => Number.isFinite(n) && n > 0) ||
        !(value >= 0 && value <= capacity)) throw new RangeError('Invalid meter capacity, time or value.')
  }

  /** Report whether the rounded-up value changed. */
  drain(seconds: number, effort = 1) {
    const shown = Math.ceil(this.value)
    this.value = Math.max(0, this.value - seconds * this.capacity / this.lifetime * effort)
    return Math.ceil(this.value) !== shown
  }

  fill(amount: number) {
    this.value = Math.min(this.capacity, this.value + amount)
    if (this.value > 0) this.elapsed = 0
  }

  /** Count complete periods. Sampling with a positive level clears any partial period. */
  emptyTicks(seconds: number) {
    if (this.value > 0) {
      this.elapsed = 0
      return 0
    }
    this.elapsed += seconds
    const ticks = Math.floor(this.elapsed / this.interval)
    this.elapsed -= ticks * this.interval
    return ticks
  }
}

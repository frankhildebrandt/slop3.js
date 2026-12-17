/** Convert elapsed seconds into bounded fixed simulation ticks and a fractional render blend. */
export class FixedStep {
  private remaining = 0

  constructor(readonly interval: number, readonly maxSteps: number) {
    if (!(interval > 0) || !Number.isFinite(interval) || !Number.isSafeInteger(maxSteps) || maxSteps < 1) {
      throw new RangeError('Expected a positive interval and tick budget.')
    }
  }

  get blend() { return this.remaining / this.interval }

  reset() { this.remaining = 0 }

  /** Discard excess time before stepping. A reset in the callback immediately cancels catch-up. */
  advance(elapsed: number, step: (dt: number) => void) {
    if (!Number.isFinite(elapsed) || elapsed < 0) throw new RangeError('Invalid elapsed time.')
    this.remaining = Math.min(this.remaining + elapsed, this.interval * this.maxSteps)
    for (let i = 0; i < this.maxSteps && this.remaining >= this.interval; i++) {
      this.remaining -= this.interval
      step(this.interval)
    }
  }
}

/** Predict authoritative time in seconds from a monotonic local millisecond clock. */
export class PredictionClock {
  private arrival = 0
  private time = 0
  private previous = 0

  constructor(private readonly limit: number) {
    if (!(limit >= 0) || !Number.isFinite(limit)) throw new RangeError('Invalid prediction horizon.')
  }

  receive(seconds: number, nowMs: number, reset = false) {
    this.time = seconds
    this.arrival = nowMs
    if (reset) this.previous = seconds
  }

  /** Interpolate between updates without rewinding or running past the horizon. */
  sample(nowMs: number) {
    const elapsed = Math.max(0, nowMs - this.arrival) / 1000
    this.previous = Math.max(this.previous, this.time + Math.min(this.limit, elapsed))
    return this.previous
  }
}

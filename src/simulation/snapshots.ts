/** Recycle two maps for adjacent complete server snapshots and interpolate one interval behind. */
export class SnapshotPair<Key, Value> {
  private previous = new Map<Key, Value>()
  private current = new Map<Key, Value>()
  private time = 0
  private interval = 0

  constructor(private readonly maxInterval: number) {}

  get size() { return this.current.size }
  latest(key: Key) { return this.current.get(key) }

  /** Populate the returned map synchronously. Its storage is recycled on later calls. */
  receive(time: number) {
    const spare = this.previous
    this.previous = this.current
    this.current = spare
    this.current.clear()
    this.interval = time - this.time
    this.time = time
    return this.current
  }

  /** Missing keys disappear immediately. Large gaps and clock resets snap to the latest sample. */
  sample<T = Value>(key: Key, time: number, blend: (before: Value, latest: Value, t: number) => T): Value | T | undefined {
    const latest = this.current.get(key)
    if (latest === undefined) return
    const before = this.previous.get(key)
    if (before === undefined || this.interval <= 0 || this.interval >= this.maxInterval) return latest
    return blend(before, latest, Math.max(0, Math.min(1, (time - this.time) / this.interval)))
  }
}

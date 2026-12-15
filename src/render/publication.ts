/** Hold related replacements until every visible participant has a current result. */
export class Publication<K extends { revision: number }, T> {
  private readonly batches = new Map<K, Set<K>>()
  private readonly results = new Map<K, { revision: number, value: T }>()

  constructor(private readonly publish: (key: K, value: T) => void) {}

  waiting(key: K) { return this.batches.has(key) }

  /** Merge overlapping batches without discarding current results. */
  join(keys: readonly K[]) {
    if (keys.length < 2) return
    const group = new Set(keys)
    if (group.size < 2) return
    for (const key of keys) {
      const prior = this.batches.get(key)
      if (prior) for (const other of prior) group.add(other)
    }
    for (const key of group) this.batches.set(key, group)
  }

  accept(key: K, revision: number, value: T) {
    if (revision !== key.revision) return
    const group = this.batches.get(key)
    if (!group) return this.publish(key, value)
    this.results.set(key, { revision, value })
    this.flush(group)
  }

  unload(key: K) {
    const group = this.batches.get(key)
    if (!group) return
    this.batches.delete(key)
    this.results.delete(key)
    group.delete(key)
    this.flush(group)
  }

  private flush(group: Set<K>) {
    for (const key of group) if (this.results.get(key)?.revision !== key.revision) return
    const ready = Array.from(group, key => this.results.get(key)!.value)
    for (const key of group) {
      this.results.delete(key)
      this.batches.delete(key)
    }
    let i = 0
    for (const key of group) this.publish(key, ready[i++])
  }
}

/** Track exactly one ordered worker's active keys. Clear on channel loss or failed delivery. */
export class Residency<K extends string | number = string> {
  private remote = new Map<K, number>()

  clear() { this.remote.clear() }

  /** Send one fresh snapshot per changed key. A missing snapshot drops that key until the next attempt. */
  prepare<S extends { revision: number }, T>(items: readonly S[], keyOf: (item: S) => K,
    load: (item: S) => T | undefined, transfer?: (snapshot: T) => readonly ArrayBuffer[]) {
    const next = new Map<K, number>()
    const entries: [K, T][] = []
    const buffers = new Set<ArrayBuffer>()
    for (const item of items) {
      const key = keyOf(item)
      if (next.has(key)) throw new Error('Duplicate residency key.')
      if (this.remote.get(key) !== item.revision) {
        const snapshot = load(item)
        if (snapshot === undefined) continue
        entries.push([key, snapshot])
        if (transfer) for (const buffer of transfer(snapshot)) buffers.add(buffer)
      }
      next.set(key, item.revision)
    }
    this.remote = next
    return { keep: [...next.keys()], entries, buffers: [...buffers] }
  }
}

/** Apply every packet in order, including those whose render result is no longer needed. */
export function applyResidency<K, T>(target: Map<K, T>, keep: readonly K[], entries: readonly (readonly [K, T])[]) {
  for (const [key, value] of entries) target.set(key, value)
  const retained = new Set(keep)
  for (const key of target.keys()) if (!retained.has(key)) target.delete(key)
}

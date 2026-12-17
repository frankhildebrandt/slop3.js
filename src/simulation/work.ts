/** Select work by priority and insertion order, sorting only the selected prefix in each queue. */
export function workBatch<T>(limit: number, compare: (a: T, b: T) => number, ...queues: Iterable<T>[]): T[] {
  const ready: T[] = []
  for (const queue of queues) {
    if (ready.length >= limit) break
    const batch: T[] = []
    for (const job of queue) {
      batch.push(job)
      if (ready.length + batch.length >= limit) break
    }
    batch.sort(compare)
    if (queues.length === 1) return batch
    for (const job of batch) ready.push(job)
  }
  return ready
}

/** Deduplicate waiting jobs until their dependency becomes available. */
export class DeferredWork<Key, Job> {
  private readonly waiting = new Map<Key, Set<Job>>()

  add(key: Key, job: Job) {
    let queue = this.waiting.get(key)
    if (!queue) this.waiting.set(key, queue = new Set())
    queue.add(job)
  }

  take(key: Key): Iterable<Job> {
    const queue = this.waiting.get(key)
    this.waiting.delete(key)
    return queue ?? []
  }
}

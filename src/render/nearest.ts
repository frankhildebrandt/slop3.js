export interface Entry<T> { item: T, distance: number }

/** Stable selection for a small render budget. The next query reuses the returned array and entries. */
export class Nearest<T> {
  private readonly entries: Entry<T>[] = []

  constructor(private readonly limit: number) {
    if (!Number.isSafeInteger(limit) || limit < 0) throw new RangeError('Expected a nonnegative integer budget.')
  }

  select(items: readonly T[], measure: (item: T) => number, range = Infinity): readonly Readonly<Entry<T>>[] {
    const { entries, limit } = this
    if (limit === 0) return entries
    let size = 0
    for (const item of items) {
      const distance = measure(item)
      if (!(distance >= 0 && distance < range)) continue
      if (size === limit && distance >= entries[size - 1].distance) continue
      if (size < limit) size++
      let i = size - 1
      const entry = entries[i] ?? { item, distance }
      while (i && entries[i - 1].distance > distance) {
        entries[i] = entries[i - 1]
        i--
      }
      entry.item = item
      entry.distance = distance
      entries[i] = entry
    }
    entries.length = size
    return entries
  }
}

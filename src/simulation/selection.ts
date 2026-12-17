/** Choose a random variant in constant time, excluding the previous index for that key. */
export class VariationPicker<Key> {
  private readonly last = new Map<Key, number>()

  constructor(private readonly random: () => number = Math.random) {}

  pick<T>(key: Key, options: readonly T[]): T {
    if (!options.length) throw new RangeError('At least one option is required.')
    const previous = this.last.get(key)
    const next = options.length === 1 ? 0 : previous === undefined || previous >= options.length
      ? Math.floor(this.random() * options.length)
      : (previous + 1 + Math.floor(this.random() * (options.length - 1))) % options.length
    this.last.set(key, next)
    return options[next]
  }
}

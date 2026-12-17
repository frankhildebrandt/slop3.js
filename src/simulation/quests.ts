export interface QuestRecord { readonly status: 'active' | 'done'; readonly marks: readonly number[]; readonly tally?: readonly number[] }

export interface QuestLimits {
  quests: number
  objectives: number
  tally: number
}

/** Track objective flags and counters without embedding quest content or save formats. */
export class QuestLog {
  constructor(private readonly limits: QuestLimits, private readonly records = new Map<string, QuestRecord>(),
    private readonly changed: () => void = () => {}) {
    if (![limits.quests, limits.objectives, limits.tally].every(value => Number.isSafeInteger(value) && value > 0)) {
      throw new RangeError('Expected positive integer quest limits.')
    }
    this.limits = { ...limits }
  }

  private accepts(index: number) {
    return Number.isInteger(index) && index >= 0 && index < this.limits.objectives
  }

  record(id: string): QuestRecord | undefined { return this.records.get(id) }

  /** Ids of the quests under way. */
  get active(): string[] { return [...this.records].flatMap(([id, { status }]) => status === 'active' ? [id] : []) }

  /** Take on quest `id`. Return false when it is already under way or done. */
  accept(id: string) {
    if (this.records.has(id) || this.records.size >= this.limits.quests) return false
    return this.write(id, { status: 'active', marks: [] })
  }

  /** Note that objective `index` of the active quest `id` is reached. Return false when nothing changed. */
  mark(id: string, index: number) {
    const record = this.records.get(id)
    if (record?.status !== 'active' || !this.accepts(index) || record.marks.includes(index)) return false
    return this.write(id, { ...record, marks: [...record.marks, index] })
  }

  /**
   * Count one more event towards objective `index` of the active quest `id`, up to `goal`. Returns the new
   * count, or undefined when the quest is not under way or the objective is already met.
   */
  count(id: string, index: number, goal: number) {
    const record = this.records.get(id)
    const current = record?.tally?.[index] ?? 0
    if (record?.status !== 'active' || !this.accepts(index) || !Number.isSafeInteger(goal) || current >= Math.min(goal, this.limits.tally)) return
    const tally = Array.from({ length: Math.max(index + 1, record.tally?.length ?? 0) },
      (_, at) => (record.tally?.[at] ?? 0) + Number(at === index))
    this.write(id, { ...record, tally })
    return current + 1
  }

  /** Close the active quest `id` as done. */
  complete(id: string) {
    return this.records.get(id)?.status === 'active' && this.write(id, { status: 'done', marks: [] })
  }

  /** Give up the active quest `id`, so it can be taken on again later. */
  abandon(id: string) {
    if (this.records.get(id)?.status !== 'active') return false
    this.records.delete(id)
    this.changed()
    return true
  }

  snapshot(): Readonly<Record<string, QuestRecord>> { return Object.fromEntries(this.records) }

  private write(id: string, record: QuestRecord) {
    this.records.set(id, record)
    this.changed()
    return true
  }
}

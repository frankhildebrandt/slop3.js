/** Rank candidates with hysteresis and an optional expiring priority override. */
export class ThreatTable<Id = string> {
  constructor(private readonly switchLead: number) {
    if (!Number.isFinite(switchLead) || switchLead < 1) throw new RangeError('Expected a lead factor of at least one.')
  }

  private readonly entries = new Map<Id, number>()
  private forced?: { readonly id: Id; readonly until: number }

  get size() { return this.entries.size }
  get ids() { return [...this.entries.keys()] }
  has(id: Id) { return this.entries.has(id) }
  of(id: Id) { return this.entries.get(id) ?? 0 }

  add(id: Id, amount: number) {
    this.entries.set(id, this.of(id) + Math.max(0, amount))
  }

  drop(id: Id) {
    this.entries.delete(id)
    if (this.forced?.id === id) this.forced = undefined
  }

  clear() {
    this.entries.clear()
    this.forced = undefined
  }

  /** Promote one candidate and hold priority until the deadline. */
  taunt(id: Id, until: number) {
    let most = this.of(id)
    for (const score of this.entries.values()) most = Math.max(most, score)
    this.entries.set(id, most + 1)
    this.forced = { id, until }
  }

  /** Keep the current target until a challenger reaches the required lead. */
  target(current: Id | undefined, now: number): Id | undefined {
    if (this.forced && now < this.forced.until && this.entries.has(this.forced.id)) return this.forced.id
    let leader: Id | undefined, most = -1
    for (const [id, threat] of this.entries) {
      if (threat > most) [leader, most] = [id, threat]
    }
    if (current !== undefined && this.entries.has(current) && most < this.of(current) * this.switchLead) return current
    return leader
  }
}

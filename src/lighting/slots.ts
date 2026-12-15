/** Seconds a point light takes to fade in or out when it joins or leaves the light budget. */
export const LIGHT_FADE_SECONDS = .4
/** A lit lamp ranks as if it were this share of its distance away, so nearly equal lamps do not swap. */
const LIT_DISTANCE_SHARE = .75

interface Slot<T> { source: T; weight: number; target: 0 | 1 }

/** Smooth start and end of a fade. */
const ease = (weight: number) => weight * weight * (3 - 2 * weight)

/** Sort by ascending rank to favor active lights over similarly distant candidates. */
export function litRank<T extends { key: string }>(slots: LightSlots<T>, key: string, distanceSquared: number) {
  return slots.isLit(key) ? distanceSquared * LIT_DISTANCE_SHARE ** 2 : distanceSquared
}

/**
 * Keep point lights in stable slots across frames. Supply a unique, stable key per source.
 * Assign and fade update the same weights array in place for use as a shader uniform.
 */
export class LightSlots<T extends { key: string }> {
  private readonly slots: (Slot<T> | undefined)[] = []
  private readonly active = new Set<string>()
  readonly weights: Float32Array<ArrayBuffer>

  constructor(capacity: number) {
    if (!Number.isSafeInteger(capacity) || capacity < 0) throw new RangeError('Expected a non-negative integer capacity.')
    this.weights = new Float32Array(capacity)
  }

  /** Whether a lamp shines or fades in right now. */
  isLit(key: string) {
    return this.active.has(key)
  }

  /** The lamp in a slot and its eased weight, or undefined for a dark slot. */
  at(index: number) {
    const slot = this.slots[index]
    return slot && { source: slot.source, weight: ease(slot.weight) }
  }

  /**
   * Keep wanted lights in the first `count` slots and immediately drop any slots beyond that budget.
   * New lights take free slots, then replace the faintest fading lights. Use snap to skip all fades.
   */
  assign(wanted: readonly T[], count: number, snap: boolean) {
    if (!Number.isInteger(count) || count < 0 || count > this.weights.length) {
      throw new RangeError('Expected an integer slot count between zero and capacity.')
    }
    this.slots.length = Math.min(this.slots.length, count)
    const pending = new Map(wanted.map(source => [source.key, source]))
    for (const slot of this.slots) {
      if (!slot) continue
      const source = pending.get(slot.source.key)
      slot.target = source ? 1 : 0
      if (source) slot.source = source
      pending.delete(slot.source.key)
    }
    for (const source of pending.values()) {
      const index = this.freeSlot(count)
      if (index === undefined) break
      this.slots[index] = { source, weight: 0, target: 1 }
    }
    this.active.clear()
    for (const slot of this.slots) if (slot?.target) this.active.add(slot.source.key)
    if (snap) this.fade(Infinity)
    else this.publish()
  }

  /** Advance every fade by `seconds` and free the slots that have faded out. */
  fade(seconds: number) {
    if (!(seconds >= 0)) throw new RangeError('Expected non-negative elapsed seconds.')
    const step = seconds / LIGHT_FADE_SECONDS
    for (const [index, slot] of this.slots.entries()) {
      if (!slot) continue
      slot.weight = Math.min(1, Math.max(0, slot.weight + (slot.target ? step : -step)))
      if (!slot.target && !slot.weight) this.slots[index] = undefined
    }
    this.publish()
  }

  private freeSlot(count: number) {
    let faintest: number | undefined
    for (let index = 0; index < count; index++) {
      const slot = this.slots[index]
      if (!slot) return index
      if (!slot.target && (faintest === undefined || slot.weight < this.slots[faintest]!.weight)) faintest = index
    }
    return faintest
  }

  private publish() {
    this.weights.fill(0)
    for (const [index, slot] of this.slots.entries()) if (slot) this.weights[index] = ease(slot.weight)
  }
}

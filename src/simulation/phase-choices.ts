import { hashAt } from '../materials/hash.js'

/** Weighted, random-access schedule. Keep even slots stable and avoid their neighbors in the gaps. */
export class PhaseChoices<Key extends string | number> {
  private readonly choices: [Key, number][]
  private readonly total: number

  constructor(entries: ReadonlyArray<readonly [Key, number]>, private readonly seed: number) {
    this.choices = entries.map(([key, weight]) => [key, weight])
    this.total = this.choices.reduce((sum, [, weight]) => sum + weight, 0)
    if (!(this.total > 0) || !Number.isFinite(this.total) || entries.some(([, weight]) => weight < 0)) {
      throw new RangeError('Expected finite non-negative weights with a positive total.')
    }
  }

  at(phase: number): Key {
    const chosen = this.draw(phase)
    if (phase % 2 === 0) return chosen
    const before = this.draw(phase - 1), after = this.draw(phase + 1)
    return chosen === before || chosen === after ? this.draw(phase, before, after) : chosen
  }

  private draw(phase: number, skip?: Key, other?: Key): Key {
    let total = this.total
    if (skip !== undefined) {
      for (const [key, weight] of this.choices) if (key === skip || key === other) total -= weight
      if (total <= 0) return skip
    }
    let chance = total * hashAt(phase, skip !== undefined ? 199 : 197, 0, this.seed)
    let last = skip ?? this.choices[0][0]
    for (const [key, weight] of this.choices) {
      if (key === skip || key === other || !weight) continue
      last = key
      chance -= weight
      if (chance < 0) return key
    }
    return last
  }
}

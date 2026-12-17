/** Reveal Unicode code points with a pause after sentence punctuation followed by a space. */
export class Typewriter {
  private readonly characters: readonly string[]
  private progress = 0
  private shown = 0

  constructor(text: string, private readonly rate: number, private readonly sentenceCost = 1) {
    this.characters = Array.from(text)
  }

  get done() { return this.shown >= this.characters.length }
  get visible() { return this.characters.slice(0, this.shown).join('') }

  /** Let `dt` seconds pass. Returns true when more of the text became visible. */
  advance(dt: number) {
    if (this.done) return false
    this.progress += dt * this.rate
    const before = this.shown
    while (!this.done && this.progress >= 1) {
      const character = this.characters[this.shown++]
      this.progress -= /[.!?]/u.test(character) && this.characters[this.shown] === ' ' ? this.sentenceCost : 1
    }
    return this.shown !== before
  }

  /** Show the whole text at once. */
  finish() { this.shown = this.characters.length }
}

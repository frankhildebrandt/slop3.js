export interface ChimeVoice {
  rate: number
  base: number
  scale: readonly number[]
  partials: readonly (readonly [ratio: number, gain: number])[]
  peak: number
}

/** Scatter chimes at a time-based rate with randomized spacing, pitch, decay and pan. */
export class ChimeCloud {
  private last?: number
  private due = 0

  constructor(private readonly context: AudioContext, private readonly output: AudioNode,
    private readonly voice: ChimeVoice, private readonly random: () => number = Math.random) {
    if (!Number.isFinite(voice.rate) || voice.rate < 0 || !voice.scale.length || !voice.partials.length) {
      throw new RangeError('Expected a finite chime rate, notes and partials.')
    }
  }

  /** Advance to the context's current time and ring the pings that fell due at this `strength` (0–1). */
  play(strength: number) {
    const now = this.context.currentTime
    const elapsed = Math.min(.25, Math.max(0, now - (this.last ?? now)))
    this.last = now
    this.due += elapsed * Math.max(0, Math.min(1, strength)) * this.voice.rate
    while (this.due >= 1) {
      this.due -= .4 + this.random() * 1.2
      this.ping(now, Math.min(1, strength))
    }
  }

  private ping(at: number, strength: number) {
    const { context, random, voice } = this
    const step = voice.scale[Math.floor(random() * voice.scale.length)]!
    const frequency = voice.base * 2 ** (step / 12) * (random() < .4 ? 2 : 1)
    const decay = .7 + random() * 1.1
    const gain = context.createGain()
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(voice.peak * (.4 + .6 * strength) * (.5 + random() * .5), at + .004)
    gain.gain.exponentialRampToValueAtTime(.0001, at + decay)
    const pan = context.createStereoPanner()
    pan.pan.value = random() * 1.6 - .8
    gain.connect(pan).connect(this.output)
    let remaining = voice.partials.length
    for (const [ratio, level] of voice.partials) {
      const oscillator = context.createOscillator()
      const partial = context.createGain()
      oscillator.frequency.value = frequency * ratio
      partial.gain.value = level
      oscillator.connect(partial).connect(gain)
      oscillator.onended = () => {
        oscillator.disconnect()
        partial.disconnect()
        if (!--remaining) {
          gain.disconnect()
          pan.disconnect()
        }
      }
      oscillator.start(at)
      oscillator.stop(at + decay + .05)
    }
  }
}

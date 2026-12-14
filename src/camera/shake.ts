export interface ShakeOptions {
  maximum: number
  decay: number
  rates?: readonly [number, number, number]
  threshold?: number
}

/** Quadratic distance attenuation, zero beyond reach. */
export function shakeAt(distance: number, reach: number, maximum: number) {
  if (!(reach > 0 && maximum >= 0 && Number.isFinite(reach) && Number.isFinite(maximum) && Number.isFinite(distance))) {
    throw new RangeError('Expected finite distance, positive reach and nonnegative amplitude.')
  }
  return maximum * Math.max(0, 1 - Math.max(0, distance) / reach) ** 2
}

/** Retain the strongest impulse. Decay is the fraction of amplitude left after one second. */
export class CameraShake {
  private strength = 0
  private time = 0
  private readonly settings: Required<ShakeOptions>

  constructor({ maximum, decay, rates = [31, 37, 43], threshold = .002 }: ShakeOptions) {
    if (!(maximum > 0 && decay > 0 && decay < 1 && threshold >= 0) ||
        ![maximum, threshold, ...rates].every(Number.isFinite)) {
      throw new RangeError('Expected a positive amplitude, fractional decay and finite angular rates.')
    }
    this.settings = { maximum, decay, rates: [...rates], threshold }
  }

  kick(amount: number) {
    if (!Number.isFinite(amount)) throw new RangeError('Expected finite amplitude.')
    this.strength = Math.min(this.settings.maximum, Math.max(this.strength, amount))
  }

  offset(seconds: number): [number, number, number] {
    if (!(seconds >= 0 && Number.isFinite(seconds))) throw new RangeError('Expected a nonnegative interval.')
    const { threshold, decay, rates } = this.settings
    if (!this.strength || this.strength < threshold) {
      this.strength = 0
      return [0, 0, 0]
    }
    this.time += seconds
    this.strength *= decay ** seconds
    const axis = (i: number) => Math.sin(this.time * rates[i] + i * 2.1) * this.strength
    return [axis(0), axis(1), axis(2)]
  }
}

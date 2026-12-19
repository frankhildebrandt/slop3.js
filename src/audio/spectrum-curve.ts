import { RealFft } from './fft.js'

export interface SpectrumCurveOptions {
  /** Values per curve, spaced evenly in pitch. */
  points?: number
  /** Samples per reading, a power of two. More samples separate low notes better but blur fast changes. */
  size?: number
  lowestHz?: number
  highestHz?: number
  /** Level drawn as 0. A full-scale sine is 0 dB. */
  quietestDb?: number
  /** Gain per octave above the lowest frequency. Levels music, which gets quieter towards high notes. */
  slopeDb?: number
}

/** Draw-ready loudness over a logarithmic frequency axis, from low to high notes and from 0 to 1. */
export class SpectrumCurve {
  private readonly curve: Float32Array
  private readonly frame: Float32Array
  private readonly window: Float32Array
  private readonly bins: Float64Array
  private readonly fft: RealFft
  private readonly quietestDb: number
  private readonly gainDb: number

  constructor(private readonly sampleRate: number, {
    points = 96, size = 1024, lowestHz = 45, highestHz = 3800, quietestDb = -66, slopeDb = 3,
  }: SpectrumCurveOptions = {}) {
    if (!(sampleRate > 0 && lowestHz > 0 && highestHz > lowestHz && highestHz < Infinity && quietestDb < 0)) {
      throw new RangeError('Expected a positive sample rate, an ascending frequency range and a negative decibel floor.')
    }
    const octaves = Math.log2(highestHz / lowestHz)
    this.fft = new RealFft(size)
    this.curve = new Float32Array(points)
    this.frame = new Float32Array(size)
    this.window = hann(size)
    this.bins = Float64Array.from({ length: points + 1 }, (_, i) => lowestHz * 2 ** (octaves * i / points) * size / sampleRate)
    this.quietestDb = quietestDb
    this.gainDb = slopeDb * octaves / points
  }

  /**
   * Read mono samples around a position in seconds. Samples beyond either end count as silence, as do notes above
   * half the sample rate. The returned array is reused by the next call.
   */
  read(samples: Float32Array, seconds: number): Float32Array {
    this.capture(samples, Math.floor(seconds * this.sampleRate) - this.frame.length / 2)
    this.fft.transform(this.frame)
    for (let i = 0; i < this.curve.length; i++) {
      const decibels = 20 * Math.log10(this.loudest(this.bins[i], this.bins[i + 1]) + 1e-9) + this.gainDb * i
      this.curve[i] = Math.min(1, Math.max(0, 1 - decibels / this.quietestDb))
    }
    return this.curve
  }

  private capture(samples: Float32Array, start: number) {
    const { frame, window } = this
    const end = Math.min(frame.length, samples.length - start)
    frame.fill(0)
    for (let i = Math.max(0, -start); i < end; i++) frame[i] = samples[start + i] * window[i]
  }

  /** Loudest magnitude between two fractional bins. Interpolating the first one keeps the low notes smooth. */
  private loudest(from: number, to: number) {
    const { fft } = this, last = fft.size / 2
    if (from >= last) return 0
    const lower = Math.floor(from), magnitude = fft.magnitude(lower)
    let loudest = magnitude + (fft.magnitude(lower + 1) - magnitude) * (from - lower)
    for (let bin = lower + 1; bin <= Math.min(to, last); bin++) loudest = Math.max(loudest, fft.magnitude(bin))
    return loudest
  }
}

/** Hann window scaled so that a full-scale sine reaches a magnitude of 1. */
function hann(size: number) {
  return Float32Array.from({ length: size }, (_, i) => (2 - 2 * Math.cos(2 * Math.PI * i / size)) / size)
}

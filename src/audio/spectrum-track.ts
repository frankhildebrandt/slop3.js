export interface SpectrumTrackOptions {
  /** Time in seconds for a peak to decay to 1/e. Zero disables smoothing. */
  release?: number
  /** Quantiles of the full recording that map to zero and one. */
  lowQuantile?: number
  highQuantile?: number
  /** Minimum distance between the two levels, to keep small fluctuations quiet. */
  minRange?: number
}

/** Collect evenly spaced spectrum curves once and read independent motion tracks in any order. */
export class SpectrumTrack {
  private readonly frames: Float32Array[] = []
  private readonly decay: number
  private readonly low: number
  private readonly high: number
  private readonly range: number

  constructor(fps: number, {
    release = .105, lowQuantile = .12, highQuantile = .97, minRange = .045,
  }: SpectrumTrackOptions = {}) {
    if (!(fps > 0 && fps < Infinity && release >= 0 && release < Infinity)) {
      throw new RangeError('Expected a positive frame rate and nonnegative release in seconds.')
    }
    if (!(lowQuantile >= 0 && lowQuantile < highQuantile && highQuantile <= 1 && minRange > 0 && minRange < Infinity)) {
      throw new RangeError('Expected increasing quantiles in [0, 1] and a positive minimum range.')
    }
    this.decay = release === 0 ? 0 : Math.exp(-1 / fps / release)
    this.low = lowQuantile
    this.high = highQuantile
    this.range = minRange
  }

  get length() { return this.frames.length }

  /** Copy one frame immediately, so the analyzer can reuse its output buffer. */
  push(frame: Float32Array) {
    if (!frame.length || (this.length && frame.length !== this.frames[0].length)) {
      throw new RangeError('Expected a constant, nonzero number of spectrum points.')
    }
    for (const level of frame) {
      if (!(level >= 0 && level <= 1)) throw new RangeError('Expected levels in [0, 1].')
    }
    this.frames.push(new Float32Array(frame))
  }

  /** Relative RMS activity from the first point up to, but excluding, the end. */
  band(first: number, end: number) {
    if (!(Number.isInteger(first) && Number.isInteger(end) && first >= 0 && first < end &&
      (!this.length || end <= this.frames[0].length))) {
      throw new RangeError('Expected a nonempty range of spectrum points.')
    }
    return this.envelope(Float64Array.from(this.frames, frame => {
      let sum = 0
      for (let j = first; j < end; j++) sum += frame[j] ** 2
      return Math.sqrt(sum / (end - first))
    }))
  }

  /** Positive spectral flux. Only increases contribute and the first frame starts at zero. */
  flux() {
    const values = new Float64Array(this.length)
    for (let i = 1; i < this.length; i++) {
      const now = this.frames[i], previous = this.frames[i - 1]
      for (let j = 0; j < now.length; j++) values[i] += Math.max(0, now[j] - previous[j])
    }
    return this.envelope(values)
  }

  /** Normalize motion within this recording. A constant signal has no relative activity. */
  private envelope(values: Float64Array) {
    if (!values.length) return new Float32Array(0)
    const sorted = values.slice().sort()
    const levelAt = (q: number) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]
    const floor = levelAt(this.low)
    const range = Math.max(this.range, levelAt(this.high) - floor)
    let level = 0
    return Float32Array.from(values, value => {
      level = Math.max(level * this.decay, Math.min(1, (value - floor) / range))
      return level
    })
  }
}

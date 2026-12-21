export interface LoopRange {
  /** Seconds into the source and length of the available pickup before that point. */
  start: number
  leadIn: number
  /** Output frames, frames per second and PCM samples per second. */
  frames: number
  fps: number
  sampleRate: number
}

/** Keep the body at full length. Crossfade its tail into the samples immediately before the loop. */
export class LoopCut {
  readonly first: number
  readonly length: number
  readonly pickup: number
  readonly duration: number
  private readonly start: number
  private readonly frames: number
  private readonly fps: number
  private readonly sampleRate: number

  constructor({ start, leadIn, frames, fps, sampleRate }: LoopRange) {
    if (!Number.isSafeInteger(frames) || frames < 1 || !(fps > 0 && fps < Infinity) ||
      !Number.isSafeInteger(sampleRate) || sampleRate < 1 || !(leadIn > 0 && leadIn <= start)) {
      throw new RangeError('Expected positive rates, a whole frame count and an available pickup.')
    }
    this.first = Math.round(start * sampleRate)
    this.duration = frames / fps
    this.length = Math.round(this.duration * sampleRate)
    this.pickup = Math.round(leadIn * sampleRate)
    if (!Number.isSafeInteger(this.first + this.length) || this.pickup < 2 || this.pickup >= this.length) {
      throw new RangeError('Expected at least two pickup samples and a longer loop.')
    }
    this.sampleRate = sampleRate
    this.frames = frames
    this.fps = fps
    this.start = this.first / sampleRate
  }

  /** Render one PCM channel, leaving headroom for equal-power summation in the caller. */
  channel(source: Float32Array) {
    if (source.length < this.first + this.length) throw new RangeError('Loop exceeds the recording.')
    const result = new Float32Array(source.subarray(this.first, this.first + this.length))
    for (let i = 1; i < this.pickup - 1; i++) {
      const phase = i / (this.pickup - 1) * Math.PI / 2
      const at = this.length - this.pickup + i
      result[at] = result[at] * Math.cos(phase) + source[this.first - this.pickup + i] * Math.sin(phase)
    }
    result[this.length - 1] = source[this.first - 1]
    return result
  }

  /** Sample two picture times and a smooth mix weight. At the closing boundary the pickup reaches frame zero. */
  picture(frame: number, fadeFrames: number) {
    if (!(frame >= 0 && frame <= this.frames && fadeFrames > 0 && fadeFrames <= this.frames)) {
      throw new RangeError('Expected a frame and a positive dissolve within the cut.')
    }
    const left = this.frames - frame
    const u = Math.max(0, 1 - left / fadeFrames)
    const pickup = Math.max((this.first - this.pickup) / this.sampleRate, this.start - left / this.fps)
    return { time: this.start + frame / this.fps, pickup, mix: u * u * (3 - 2 * u) }
  }
}

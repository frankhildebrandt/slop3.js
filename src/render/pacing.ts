/** Report one-second windows of frame time, slow frames and throughput from monotonic timestamps. */
export class FrameStats {
  private count = 0
  private baseline?: number
  private last?: number
  private worst = 0
  private slow = 0
  fps = 0
  longestMs = 0
  slowFrames = 0

  /** Supply a timestamp in milliseconds. Returns true when a new window is available. */
  frame(now: number) {
    this.baseline ??= now
    if (this.last !== undefined) {
      const frameMs = now - this.last
      this.worst = Math.max(this.worst, frameMs)
      if (frameMs > 1000 / 30) this.slow++
      this.count++
    }
    this.last = now
    const elapsed = now - this.baseline
    if (elapsed < 1000) return false
    this.fps = Math.round(1000 * this.count / elapsed)
    this.longestMs = Math.round(this.worst)
    this.slowFrames = this.slow
    this.baseline = now
    this.count = this.worst = this.slow = 0
    return true
  }

  reset() {
    this.count = this.worst = this.slow = 0
    this.baseline = this.last = undefined
  }
}

/** Measure the display refresh rate from the median interval of `frames` animation frames. */
export function measureRefreshRate(frames = 24, request: (tick: FrameRequestCallback) => void = requestAnimationFrame): Promise<number> {
  if (!Number.isSafeInteger(frames) || frames < 1) throw new RangeError('Expected a positive interval count.')
  return new Promise(resolve => {
    const intervals: number[] = []
    let last: number | undefined
    const tick = (now: number) => {
      if (last !== undefined) intervals.push(now - last)
      last = now
      if (intervals.length < frames) {
        request(tick)
        return
      }
      intervals.sort((a, b) => a - b)
      resolve(1000 / Math.max(1, intervals[intervals.length >> 1]))
    }
    request(tick)
  })
}

/** Resolve on the next animation frame, so the page can paint a status update between long measurements. */
export const nextFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))

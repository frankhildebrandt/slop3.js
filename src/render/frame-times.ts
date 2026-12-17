/** Allocate a phase breakdown only for frames exceeding a gap or CPU budget. Times use milliseconds. */
export class FrameTimes<Phase extends string> {
  private readonly phases
  private state?: string
  private started = 0
  private lastMark = 0
  private cpu = 0
  private finished?: number
  peakGap = 0
  peakCpu = 0

  constructor(readonly names: readonly Phase[], readonly gapLimit: number, readonly cpuLimit: number) {
    this.phases = new Float64Array(names.length)
  }

  begin(state: string, gap: number, now = performance.now(), frameTime?: number) {
    const previous = this.state
    if (previous !== undefined) this.peakGap = Math.max(this.peakGap, gap)
    const slow = previous !== undefined && (gap >= this.gapLimit || this.cpu >= this.cpuLimit) ? {
      state: previous, gap, cpu: this.cpu, phases: Array.from(this.phases),
      idle: this.finished === undefined ? 0 : now - this.finished,
      delay: frameTime === undefined ? 0 : now - frameTime,
    } : undefined
    this.state = state
    this.started = this.lastMark = now
    this.phases.fill(0)
    this.finished = undefined
    this.cpu = 0
    return slow
  }

  mark(phase: Phase, now = performance.now()) {
    this.phases[this.names.indexOf(phase)] += now - this.lastMark
    this.lastMark = now
  }

  done(now = performance.now()) {
    this.finished = now
    this.cpu = now - this.started
    this.peakCpu = Math.max(this.peakCpu, this.cpu)
  }

  breakFrameSequence() { this.state = undefined }
}

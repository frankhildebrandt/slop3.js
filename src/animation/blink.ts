export interface BlinkTiming { closing: number; hold: number; opening: number }

function duration({ closing, hold, opening }: BlinkTiming) {
  const total = closing + hold + opening
  if (!(closing > 0 && hold >= 0 && opening > 0 && Number.isFinite(total))) {
    throw new RangeError('Expected positive eyelid travel times and a nonnegative hold.')
  }
  return total
}

function smooth(value: number, start: number, end: number) {
  if (value <= start) return 0
  if (value >= end) return 1
  const t = (value - start) / (end - start)
  return t * t * (3 - 2 * t)
}

/** Sample a single closure, in seconds since onset. Zero means fully open. */
export function blinkClosure(elapsed: number, timing: BlinkTiming) {
  const end = duration(timing)
  if (elapsed < timing.closing) return smooth(elapsed, 0, timing.closing)
  return 1 - smooth(elapsed, timing.closing + timing.hold, end)
}

/** Repeat independent of the animation clip clock. Overlapping events use the strongest closure. */
export function blinkTrack(period: number, starts: readonly number[], timing: BlinkTiming) {
  const span = duration(timing)
  if (!(period >= span && Number.isFinite(period)) || starts.some(t => !(t >= 0 && t < period))) {
    throw new RangeError('A blink must fit in one period and start inside it.')
  }
  const offsets = [...starts], shape = { ...timing }
  return (seconds: number) => {
    const t = seconds % period
    const clock = t < 0 ? t + period : t
    let closed = 0
    for (const start of offsets) {
      const elapsed = clock < start ? clock - start + period : clock - start
      if (elapsed < span) closed = Math.max(closed, blinkClosure(elapsed, shape))
    }
    return closed
  }
}

import { crtPower } from 'slop3.js/animation/crt-power'

/** Interrupt an oscilloscope trace, letting the tube warm back up before the next sweep. */
export function scopeSignal(seconds: number, transition = 1) {
  if (!Number.isFinite(transition) || transition <= 0) throw new RangeError('Expected a positive transition time.')
  const closed = Math.min(seconds - 1.6, 5.6 - seconds)
  const { width, height, picture, glow } = crtPower(closed / transition)
  return { width: 360 * width, height: 240 * height, picture, glow }
}

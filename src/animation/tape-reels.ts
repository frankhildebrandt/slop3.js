export interface TapeReels {
  supplyRadius: number
  takeUpRadius: number
  supplyAngle: number
  takeUpAngle: number
  travel: number
}

/** Sample two reels at a fraction of tape length. Both angles start at zero, in radians.
 * The pack area sets each radius and each full turn adds one layer of tape.
 */
export function tapeReels(hub: number, full: number, turns: number, progress: number): TapeReels {
  if (!(hub > 0 && full > hub && turns > 0 && Number.isFinite(full) && Number.isFinite(turns))) {
    throw new RangeError('Expected positive hub, larger full radius and positive turns.')
  }
  if (!(progress >= 0 && progress <= 1)) throw new RangeError('Expected a tape fraction from 0 to 1.')
  const left = Math.sqrt(1 - progress), right = Math.sqrt(progress)
  const supplyRadius = Math.hypot(full * left, hub * right)
  const takeUpRadius = Math.hypot(hub * left, full * right)
  const travel = Math.PI * turns * progress * (full + hub)
  return {
    supplyRadius, takeUpRadius, travel,
    supplyAngle: travel / (.5 * full + .5 * supplyRadius),
    takeUpAngle: travel / (.5 * hub + .5 * takeUpRadius),
  }
}

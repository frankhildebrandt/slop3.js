const smooth = (t: number) => t * t * (3 - 2 * t)

/** Sample a repeating heel-to-toe step. Scale travel and rise to the rig's reach and clearance. */
export function strideAt(phase: number, support: number, landing = -.23, pushOff = .43) {
  if (!(support > 0 && support < 1) || ![phase, landing, pushOff].every(Number.isFinite)) {
    throw new RangeError('Expected a support fraction in (0, 1) and finite phase and angles.')
  }
  const step = phase - Math.floor(phase)
  if (step >= support) {
    const swing = (step - support) / (1 - support)
    return {
      travel: 2 * smooth(swing) - 1,
      rise: Math.sin(Math.PI * swing),
      pitch: pushOff + (landing - pushOff) * smooth(Math.min(1, swing / .8)),
    }
  }
  const stance = step / support
  const heel = 1 - smooth(Math.min(1, stance / .24))
  const toe = smooth(Math.max(0, (stance - .57) / .43))
  return { travel: 1 - 2 * step / support, rise: 0, pitch: landing * heel + pushOff * toe }
}

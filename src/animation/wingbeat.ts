/**
 * Sample a right wing in radians at a cycle count and a root-to-tip fraction.
 * Starting at the upper reversal, a short downstroke leads into a longer recovery.
 * For a wing along +X and head toward +Y, apply twist about X, stroke about -Y,
 * then sweep about Z. Mirror the result across X for the left wing.
 */
export function wingbeat(cycles: number, span: number, strength = 1) {
  if (!Number.isFinite(cycles) || !(span >= 0 && span <= 1 && strength >= 0 && strength <= 1)) {
    throw new RangeError('Expected finite cycles and span and strength in [0, 1].')
  }
  if (strength === 0) return { stroke: 0, twist: 0, sweep: 0 }

  const phase = 2 * Math.PI * (cycles - Math.floor(cycles) - .065 * span * span)
  const swing = phase + .2 * (1 - Math.cos(phase))
  return {
    stroke: strength * (.31 + .9 * Math.cos(swing)),
    twist: -strength * (.06 + .32 * span) * Math.sin(swing),
    sweep: strength * .16 * Math.sin(2 * swing),
  }
}

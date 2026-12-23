import { smoothstep } from './interpolation.js'

/** Flip a rectangular die from an overhead ink pad to the paper. All dimensions use the same units. */
export function selfInkingStamp(gap: number, span: number, thickness: number) {
  const diameter = Math.hypot(span, thickness)
  if (!(span > 0 && thickness > 0 && diameter < gap && Number.isFinite(gap))) {
    throw new RangeError('The pad gap must exceed the diagonal of a positive, finite die cross section.')
  }
  const stroke = gap - thickness
  const room = (diameter - thickness) / 2

  /** Sample a normalized press. Drop and travel increase downwards. Zero angle points ink side up. */
  return (press: number) => {
    if (!(press >= 0 && press <= 1)) throw new RangeError('Expected press between zero and one.')
    const travel = stroke * press
    const angle = Math.PI * smoothstep(room, stroke - room, travel)
    return { drop: thickness / 2 + travel, travel, angle, contact: press === 1 }
  }
}

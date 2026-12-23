import { zipper } from 'slop3.js/animation/zipper'

const seam = zipper(440, 84, .34)

/** Open a pencil case at the right edge. Each tooth stays at its original tape distance. */
export function pencilCase(open: number) {
  const { slider, point } = seam(open)
  const teeth = Array.from({ length: 56 }, (_, i) => point(8 * i))
  return { slider, teeth }
}

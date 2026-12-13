import { loft, loftContours } from 'slop3.js/geometry/loft'

/** Four elliptical rings with a contrasting band. Offsetting the top shifts the neck. */
export function vase() {
  return loft([
    { y: 0, radius: [.6, .6] },
    { y: .8, radius: [1, .9], swatch: 1 },
    { y: 1.2, radius: [.9, .8] },
    { y: 2, radius: [.4, .4], center: [.2, 0] },
  ], 16, 0, true)
}

/** Corresponding vertices on the two outlines form a beveled edge. */
export function bevel() {
  return loftContours([
    [[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]],
    [[-.8, -.8, .2], [.8, -.8, .2], [.8, .8, .2], [-.8, .8, .2]],
  ])
}

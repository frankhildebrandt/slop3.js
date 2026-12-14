import { canopy } from 'slop3.js/geometry/canopy'

export function fir(radius = 2, sides: 4 | 8 = 8) {
  return canopy({
    sides, trunk: [[0, .32], [3, .24]],
    crown: [[2, radius], [4, radius * .62], [4, radius * .85],
      [6, radius * .36], [6, radius * .53], [8, .08]],
  }, (height, foliage) => foliage ? [.09, .24 + height / 14, .43] : [.46, .24, .12])
}

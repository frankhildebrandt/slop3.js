import { chamferedPrism } from 'slop3.js/geometry/chamfer'

export function gem(bevel = 42, taper = .67) {
  return chamferedPrism({
    halfWidth: 154, halfDepth: 99, height: 174,
    bottom: -87, bevel, taper,
  })
}

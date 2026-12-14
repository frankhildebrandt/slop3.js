import { beamBetween, rodBetween } from 'slop3.js/three/spans'
import { Vector3 } from 'three'

export function truss(height = 178, radius = 7) {
  const a = new Vector3(-218, -96, 0), b = new Vector3(218, -96, 0)
  const peak = new Vector3(0, height - 96, 0)
  return [
    beamBetween(a, b, 36, 20, 24),
    beamBetween(a, peak, 28, 16), beamBetween(peak, b, 28, 16),
    ...[-1, 0, 1].map(i => rodBetween(new Vector3(124 * i, -96, 0), peak, radius)),
  ]
}

import { tube, type TubeRing } from 'slop3.js/geometry/tube'

type Ring = [x: number, y: number, depth: number, height: number, halfWidth?: number]
const amber = 0, ivory = 1, hoof = 2, gold = 3, eye = 4

/** Sculpt in side elevation. Store material and joint together in the fourth component. */
export function stag() {
  const corners: number[] = []
  function part(paint: number, joint: number, rings: Ring[], sides = 8) {
    const path = rings.map(([x, y, z, h, w = h]): TubeRing => [z, y, -x, w, h])
    const { positions: p, indices } = tube(path, sides)
    for (const i of indices) corners.push(-p[3 * i + 2], p[3 * i + 1], p[3 * i], joint * 8 + paint)
  }
  part(amber, 0, [
    [-.89, 1.24, 0, .08], [-.77, 1.23, 0, .24], [-.57, 1.2, 0, .34, .285],
    [-.31, 1.195, 0, .306, .25], [.1, 1.17, 0, .36, .28], [.4, 1.19, 0, .406, .3],
    [.61, 1.23, 0, .31, .22], [.7, 1.32, 0, .19],
  ], 11)
  part(ivory, 0, [[-.72, 1.36, 0, .097], [-.965, 1.51, 0, .077], [-1.09, 1.54, 0, .012]], 6)
  part(amber, 0, [[.398, 1.238, 0, .257], [.574, 1.52, 0, .28], [.73, 1.8, 0, .171], [.82, 1.99, 0, .146]], 9)
  part(ivory, 0, [[.628, 1.216, 0, .052], [.791, 1.505, 0, .09, .136], [.862, 1.807, 0, .057]], 7)
  part(amber, 0, [[.693, 1.986, 0, .10], [.813, 1.99, 0, .182, .147], [.97, 1.96, 0, .16, .138],
    [1.12, 1.887, 0, .108, .092], [1.234, 1.844, 0, .084, .089]], 9)
  part(hoof, 0, [[1.185, 1.855, 0, .077], [1.25, 1.842, 0, .078], [1.271, 1.829, 0, .047]], 7)
  for (const side of [-1, 1]) {
    const z = side * .144
    part(eye, 0, [[.913, 1.987, z, .01], [.956, 2.004, z, .033], [.99, 2.013, z, .009]], 6)
    part(amber, 0, [[.8, 2.048, z * .69, .046], [.692, 2.136, z * 1.54, .074, .047], [.56, 2.203, z * 2.09, .008]], 6)
    const tine = (...rings: Ring[]) => part(gold, 9, rings, 6)
    tine([.85, 2.08, z * .57, .052], [.773, 2.27, z, .054], [.437, 2.388, z * 2, .055],
      [.14, 2.54, z * 2.88, .04], [-.068, 2.818, z * 3.4, .026], [-.126, 3.02, z * 3.58, .003])
    tine([.758, 2.246, z, .037], [.914, 2.43, z * 1.32, .031], [.988, 2.629, z * 1.51, .003])
    tine([.413, 2.38, z * 2, .042], [.51, 2.642, z * 2.23, .032], [.691, 2.893, z * 2.04, .003])
    tine([.52, 2.63, z * 2.25, .026], [.476, 2.91, z * 2.63, .015], [.526, 3.076, z * 2.73, .003])
    tine([.118, 2.54, z * 2.89, .033], [.182, 2.773, z * 3.2, .022], [.302, 3.029, z * 3.06, .002])
    tine([.02, 2.713, z * 3.21, .031], [-.224, 2.774, z * 3.54, .021], [-.43, 2.932, z * 3.69, .003])
    for (const fore of [true, false]) {
      const joint = 1 + (side < 0 ? 2 : 0) + (fore ? 0 : 1)
      const hip = fore ? .455 : -.59, knee = fore ? .413 : -.737, foot = fore ? .46 : -.568
      const d = z * 1.15
      part(amber, joint, [[hip, 1.267, z, .073], [hip, 1.138, z, fore ? .138 : .184],
        [hip + (fore ? .044 : .118), .871, d, fore ? .083 : .13], [knee, .539, d, .057], [knee, .49, d, .033]], 7)
      part(amber, joint + 4, [[knee, .59, d, .051], [knee, .521, d, .061],
        [foot - .023, .176, d, .036], [foot, .102, d, .042]], 6)
      part(hoof, joint + 4, [[foot - .01, .142, d, .034], [foot + .015, .06, d, .055],
        [foot + .065, .018, d, .057, .046]], 6)
    }
  }
  return corners
}

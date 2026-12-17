import type { Model, XYZ } from '../model.js'

/** Curve each vane around its shaft, tapering to a swept tip instead of a round tube. */
function feather(m: Model, root: XYZ, tip: XYZ, width: number, ink: number, sweep = 0) {
  const x = tip[0] - root[0], z = tip[2] - root[2]
  const length = Math.hypot(x, z)
  function point(t: number, side: number, breadth: number): XYZ {
    const camber = Math.sin(t * Math.PI)
    const spread = side * width * breadth + sweep * camber
    return [root[0] + x * t - z / length * spread,
      root[1] + (tip[1] - root[1]) * t + .025 * camber - .24 * width * Math.abs(side) * breadth,
      root[2] + z * t + x / length * spread]
  }
  let start = [point(0, -1, .34), root, point(0, 1, .34)]
  for (const [t, breadth] of [[.42, 1], [.76, .9], [.935, .55], [1, .075]]) {
    const end = [-1, 0, 1].map(s => point(t, s, breadth))
    for (let j = 0; j < 2; j++) m.quad(start[j], start[j + 1], end[j + 1], end[j], ink)
    start = end
  }
  if (length > .63) {
    const tint = ink > 0xeeee00 ? 0xd8b69b : 0x996149
    const a = point(.42, 0, 0)
    m.rod(a, point(.76, 0, 0), .0045, tint, 4)
  }
}

export function tail(m: Model) {
  for (let i = -5; i <= 5; i++) {
    feather(m, [i * .021, .04, -.32], [i * .091, .105 - .011 * Math.abs(i), -1.19 + i * i * .006],
      .086, i % 2 ? 0xfff5de : 0xf3ddcc)
  }
}

/** Layer primaries, secondaries and two rows of coverts on the same articulated wing. */
export function wing(m: Model, side: number) {
  m.part = side
  const p = (x: number, y: number, z: number): XYZ => [x * side, y, z]
  const fingers = [[1.6, -.67], [1.889, -.662], [2.148, -.562], [2.346, -.386],
    [2.489, -.187], [2.501, .033], [2.361, .247]]
  for (const [i, [x, z]] of fingers.entries()) {
    feather(m, p(1.09 + i * .038, .064 + i * .005, -.262 + i * .074),
      p(x, .051 + i * .032, z), .137 - .005 * i, i % 2 ? 0x302032 : 0x493040, -.057 * side)
  }
  for (let i = 0; i < 13; i++) {
    const t = i / 12
    feather(m, p(.063 + t, .071 + .025 * t, .17), p(.155 + 1.33 * t, -.06 + .083 * t, -.49 - .147 * Math.sin(t * 2.)),
      .108, [0x5e3341, 0x42283a, 0x52293a][i % 3], -.031 * side)
  }
  for (let row = 0; row < 2; row++) {
    const palette = row ? [0xc36a2d, 0xa44621, 0xe6873c] : [0x77362c, 0x91422d, 0x733231]
    for (let i = 0; i < 17; i++) {
      const t = i / 16, arch = Math.sin(Math.PI * t)
      const reach = 1.9 * t + .19 - .175 * row * t
      const chord = .222 + .098 * arch - .069 * t
      const h = .11 + .046 * row + .038 * arch
      feather(m, p(.035 + 1.23 * t, h, chord), p(reach, h - .059 + .12 * t ** 4,
        -.302 - .084 * arch + .358 * t ** 5 + .179 * row), .122 - .026 * t, palette[i % 3], -.03 * side)
    }
  }
  m.path([[...p(.055, .074, .161), .17, .124], [...p(.54, .169, .224), .169, .109],
    [...p(1, .162, .247), .123, .091], [...p(1.419, .116, .191), .051, .059]], 0xaa4e23, 16)
}

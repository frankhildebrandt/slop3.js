import { Model, type XYZ } from '../model.js'

const ivory = 0xffeed6, gold = 0xfeb628, umber = 0x84442a, black = 0x382338

/** Pin the short coverts to a swept shoulder and splay separate primary feathers at each tip. */
export function sculpt() {
  const m = new Model()
  m.oval([0, .016, .025], [.21, .19, .62], umber, 18)
  m.oval([0, .073, .49], [.188, .194, .28], ivory, 20)
  m.oval([0, .063, .735], [.092, .074, .161], gold)
  m.oval([0, .012, .852], [.046, .078, .041], gold)
  for (let i = -4; i <= 4; i++) {
    m.path([[0, .032, -.31, .035, .063], [.067 * i, .067, -.85, .039, .077],
      [.085 * i, .084, -1.02 + i * i * .006, .012, .048]], ivory)
  }
  for (const sign of [-1, 1]) {
    const s = (x: number, y: number, z: number): XYZ => [x * sign, y, z]
    m.oval(s(.138, .109, .654), [.032, .034, .032], 0x241d2c)
    m.oval(s(.161, .123, .666), [.008, .008, .008], ivory)
    m.rod(s(.145, .153, .589), s(.122, .131, .697), .03, ivory)
    m.part = sign
    m.path([[0, .028, .107, .119, .276], [...s(.71, .128, .215), .102, .26],
      [...s(1.38, .08, .123), .067, .224], [...s(1.74, .096, -.029), .046, .146]], umber, 12)
    for (let i = 0; i < 21; i++) {
      const t = i / 20
      const root = s(.093 + 1.57 * t, .071 + .041 * Math.sin(t * 3), .29 - .16 * t * t)
      const reach = .26 + .48 * t ** 3
      const end = s(Math.abs(root[0]) + reach, .015 + .21 * t ** 6, -.535 + .12 * t + .46 * t ** 8)
      const mid = root.map((v, j) => v * .44 + end[j] * .56) as XYZ
      m.path([[...root, .052, .093], [...mid, .039, .116], [...end, .019, .064]],
        [0x402337, 0x54283a, 0x613035][i % 3], 8)
      m.path([[...root, .06, .105], [...s(Math.abs(mid[0]), mid[1] + .033, mid[2]), .036, .081]],
        i % 2 ? 0x964528 : 0xb35a2a, 7)
    }
    for (let i = 0; i < 6; i++) {
      m.path([[...s(1.46, .089, .153 - i * .065), .04, .088],
        [...s(1.93, .12, .198 - i * .078), .051, .094],
        [...s(2.31 - i ** 2 * .013, .24 - i * .019, .27 - i * .139), .006, .024]], black)
    }
  }
  return m.vertices
}

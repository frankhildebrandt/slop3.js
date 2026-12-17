import type { Forms } from '../forms.js'
import type { XYZ } from '../model.js'

const teal = 0x27aab4, mint = 0x84fbd7

/** Connect every fin ray to a shared membrane so the tail can flex as a single piece. */
function fan(m: Forms, root: XYZ, edge: XYZ[]) {
  for (const [i, tip] of edge.entries()) {
    if (i) m.face(root, edge[i-1], tip, teal)
    m.path([[...root, .027, .027], [...tip, .007, .007]], i % 2 ? 0x3c668f : mint, 5)
    if (i) m.rod(tip, edge[i-1], .011, mint, 5)
  }
}

export function fins(m: Forms) {
  fan(m, [-.265, .442, 0], Array.from({ length: 11 }, (_, i) => {
    const t = i / 10
    return [-1.135 + .968 * t, .272 + .531 * Math.sin(t * 2.67) + .17*t + .043*(i%2), .03*Math.sin(i)]
  }))
  for (const s of [-1, 1]) {
    fan(m, [-.137, -.064, s*.583], Array.from({ length: 9 }, (_, i) => {
      const t = i / 8
      return [-.866 + .482 * t, -.086 - .477*t - .084*Math.sin(t*3), s*(.697 + .142*Math.sin(t*3))]
    }))
  }
  m.part = 1
  m.path([[-.801, 0, 0, .267, .274], [-1.158, .068, 0, .146, .124],
    [-1.357, .093, 0, .084, .076]], 0x2451a6, 12)
  fan(m, [-1.18, .07, 0], Array.from({ length: 15 }, (_, i) => {
    const t = i / 14
    return [-1.851 + .208*Math.sin(Math.PI*t) + .031*(i%2), -.422 + 1.137*t, .082*Math.sin(6*t)]
  }))
}

export function reef(m: Forms) {
  m.part = 11
  const root: XYZ = [0, 0, 0]
  const stem = 0x932983
  m.path([[0, -5, .012, .218, .147], [-.023, -.529, 0, .107, .087], [0, .08, 0, .071, .063]], stem)
  for (let i = 0; i < 7; i++) {
    const a = i / 6 - .5
    const base: XYZ = [a*.271, .298, 0]
    const end: XYZ = [a*.72, .939 - a*a*.94 + .05*Math.sin(i*18.), .11*Math.sin(i)]
    m.path([[...root, .054, .054], [...base, .041, .041], [...end, .013, .013]], stem, 6)
    for (let j = 0; j < 5; j++) {
      const t = .16*j+.22, sign = j % 2 ? -1 : 1
      const x = base[0] + (end[0]-base[0])*t
      const y = base[1] + (end[1]-base[1])*t, z = end[2]*t
      const p: XYZ = [x + sign*(.068 + .049*Math.sin(i+j)), y+.13, z+.037]
      m.path([[x,y,z,.023,.023], [p[0],y+.061,z+.026,.016,.017], [...p,.009,.009]], stem, 5)
      m.oval(p, [.016,.032,.016], 0xffaf9f, 5)
    }
  }
}

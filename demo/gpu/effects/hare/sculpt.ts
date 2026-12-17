import { Forms } from '../forms.js'
import type { XYZ } from '../model.js'

const white = 0xfff3dd, pink = 0xfc8e96, sand = 0xf0c7a2

export function sculpt() {
  const m = new Forms()
  m.oval([-.068, .33, .0], [.416, .338, .257], white, 24)
  m.oval([-.46, .451, .01], [.152, .147, .151], white, 16)
  m.oval([.297, .625, .017], [.287, .281, .278], white, 24)
  for (const sign of [-1, 1]) {
    const p = (x: number, y: number, z: number): XYZ => [x, y, z * sign]
    m.oval(p(.458, .662, .21), [.064, .083, .058], 0x302039, 16)
    m.oval(p(.49, .691, .252), [.015, .015, .015], white)
    m.oval(p(.48, .586, .221), [.044, .025, .02], 0xffb49a)
    m.oval(p(.492, .562, .104), [.117, .083, .103], white)
    for (let j = -1; j <= 1; j++) m.rod(p(.52, .569, .132), p(.557, .569 - j * .056, .389), .0045, sand, 5)
    m.part = 1
    m.path([[...p(.221, .771, .09), .096, .071], [...p(.097, 1.132, .166), .114, .087],
      [...p(-.056, 1.305, .205), .064, .052], [...p(-.121, 1.338, .225), .023, .017]], white, 16)
    m.path([[...p(.269, .873, .119), .026, .027], [...p(.18, 1.133, .188), .06, .046],
      [...p(-.029, 1.282, .226), .039, .017]], pink, 12)
    m.part = 2
    m.oval(p(-.228, .212, .141), [.245, .223, .169], white)
    m.oval(p(-.202, .053, .165), [.224, .074, .131], sand)
    m.part = 3
    m.oval(p(.199, .162, .149), [.128, .166, .102], white)
    m.oval(p(.258, .047, .159), [.121, .056, .083], sand)
    m.part = 0
  }
  m.oval([.604, .599, 0], [.043, .035, .046], pink)
  for (let i = 0; i < 5; i++) {
    m.part = i + 4
    m.rings([0, 0, 0], [[-1.6, .587], [-.262, .493], [-.146, .508], [-.023, .477], [.036, .379]], 0x436258, 9)
    m.oval([0, -.031, 0], [.496, .121, .506], 0x86bb36, 16)
    for (let j = 0; j < 17; j++) {
      const t = j * 2.4 + i
      const s = .049 + .039 * Math.cos(t * 7.3)
      const dx = .431 * Math.cos(t), dz = .428 * Math.sin(t)
      m.oval([dx, -.015, dz], [.081, s, .083], j % 3 ? 0x82b435 : 0x66972e, 7)
      const v: XYZ = [dx * .89, .013, dz * .89]
      m.face(v, [dx, .159 + s, dz], [dx + .081, .006, dz + .063], 0x9eca42)
    }
    const x = i%2 ? -.33 : .39
    for (let j = 0; j < 5; j++) {
      const t = j * 2 * Math.PI / 5
      m.oval([x + .057 * Math.sin(t), .151, -.128 + .059 * Math.cos(t)], [.043, .032, .046], 0xfff4dd, 7)
    }
    m.rod([x, .038, -.128], [x, .17, -.128], .023, 0x66972e)
    m.oval([x, .17, -.128], [.053, .04, .048], 0xffb52c)
  }
  return m.vertices
}

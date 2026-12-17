import { Forms } from '../forms.js'
import { brilliant } from '../gemstone.js'

const brass = 0xffb73c, bronze = 0xb25a23, rim = 0xffdf83, jade = 0x11dbc2, black = 0x112339

export function sculpt() {
  const m = new Forms()
  m.oval([0, 0, -.317], [1.937, 1.937, .283], black, 48)
  for (const [radius, w, ink] of [[1.94, .086, brass], [1.767, .033, rim], [1.682, .067, bronze], [.883, .048, rim]]) {
    m.rim([0, 0, 0], radius, w, ink, 96)
  }
  for (let i = 0; i < 48; i++) {
    const t = i * Math.PI / 24
    const a = i % 4 ? 1.807 : 1.724
    m.rod([a*Math.cos(t), a*Math.sin(t), .049], [1.884*Math.cos(t), 1.884*Math.sin(t), .049], .018, rim, 6)
  }
  for (let k = 0; k < 2; k++) {
    m.part = k + 1
    const r = 1.481 - .381 * k, z = .021 + .076 * k
    m.rim([0, 0, z], r, .123, k ? bronze : brass, 72)
    m.rim([0, 0, z+.118], r, .037, rim, 72)
    for (let i = 0; i < 24; i++) {
      const t = i * Math.PI / 12 + k * Math.PI / 24
      const x = Math.cos(t), y = Math.sin(t)
      m.rod([x*(r-.161), y*(r-.161), z], [x*(r+.161), y*(r+.161), z], .077, k ? rim : bronze, 6)
      m.oval([r*x, r*y, z+.156], [.051, .056, .038], i % 3 ? black : jade, 10)
    }
  }
  m.part = 3
  brilliant(m, .584, .357, 0x0ae7d2)
  for (let i = 0; i < 8; i++) {
    m.part = 4 + i
    m.box([0, .528, .374], [.291, .78, .156], bronze, .037)
    m.box([0, .528, .421], [.247, .74, .087], black, .027)
    m.box([0, .891, .374], [.306, .116, .21], brass, .032)
    m.face([-.139, .149, .467], [0, -.022, .537], [.139, .149, .467], brass)
    m.oval([0, .59, .463], [.096, .177, .048], rim, 12)
    m.oval([0, .59, .482], [.074, .155, .046], jade, 12)
    for (const y of [.231, .788]) m.oval([0, y, .467], [.032, .032, .018], brass, 8)
  }
  return m.vertices
}

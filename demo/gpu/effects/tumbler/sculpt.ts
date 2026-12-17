import { Forms } from '../forms.js'

const brass = 0xffb73c, bronze = 0xb25a23, rim = 0xffdf83, jade = 0x11dbc2, black = 0x112339

export function sculpt() {
  const m = new Forms()
  m.oval([0, 0, -.317], [1.907, 1.907, .251], black, 32)
  for (const [radius, w, ink] of [[1.94, .086, brass], [1.767, .033, rim], [1.682, .067, bronze], [.883, .048, rim]]) {
    m.rim([0, 0, 0], radius, w, ink, 64)
  }
  for (let i = 0; i < 48; i++) {
    const t = i * Math.PI / 24
    const a = i % 4 ? 1.807 : 1.724
    m.rod([a*Math.cos(t), a*Math.sin(t), .049], [1.884*Math.cos(t), 1.884*Math.sin(t), .049], .018, rim, 6)
  }
  for (let k = 0; k < 2; k++) {
    m.part = k + 1
    const r = 1.481 - .381 * k, z = .021 + .076 * k
    m.rim([0, 0, z], r, .123, k ? bronze : brass)
    m.rim([0, 0, z+.097], r, .037, rim)
    for (let i = 0; i < 24; i++) {
      const t = i * Math.PI / 12 + k * Math.PI / 24
      const x = Math.cos(t), y = Math.sin(t)
      m.rod([x*(r-.161), y*(r-.161), z], [x*(r+.161), y*(r+.161), z], .077, k ? rim : bronze, 6)
      m.oval([r*x, r*y, z+.133], [.051, .056, .038], i % 3 ? black : jade, 7)
    }
  }
  m.part = 3
  for (let i = 0; i < 6; i++) {
    const t = i * Math.PI / 3, angle = t + Math.PI / 3
    m.face([0, 0, .54], [.573*Math.cos(t), .573*Math.sin(t), .121],
      [.573*Math.cos(angle), .573*Math.sin(angle), .121], i % 2 ? jade : 0x2995c3)
    m.rod([0, 0, .54], [.573*Math.cos(t), .573*Math.sin(t), .121], .014, rim, 6)
  }
  for (let i = 0; i < 8; i++) {
    m.part = 4 + i
    m.box([0, .528, .374], [.282, .78, .116], black)
    m.box([0, .891, .374], [.294, .113, .192], brass)
    m.face([-.139, .149, .431], [.139, .149, .431], [0, -.022, .537], brass)
    m.oval([0, .609, .442], [.074, .161, .046], jade, 8)
  }
  return m.vertices
}

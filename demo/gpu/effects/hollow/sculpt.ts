import { Forms } from '../forms.js'

const palette = [0x9c5fff, 0x7040e8, 0xff89fa, 0x3e9fff, 0x78ecef]

export function sculpt() {
  const m = new Forms()
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 11; j++) {
      const t = j / 10
      const x = sign * (.928 + t * 1.67)
      const y = -1.542 + .129 * Math.cos(j*2.7)
      const h = .517 + 1.243 * Math.sin(t * Math.PI) ** 2 + .676 * Math.cos(t * 19) ** 2
      const z = .523 * Math.sin(j * 3.9)
      const k = .163 + .057 * Math.sin(t * 16)
      const lean = (.132 + .314 * Math.cos(j*4.08)) * sign
      m.part = j+1
      m.rings([x, y, z], [[0, k*.917], [h * .791, k, k, lean * .79],
        [h * 1.02, .014, .012, lean]], palette[(j + 3 + sign) % 5], 6)
      m.part = 0
      m.oval([x, y, z+.047], [.387, .286, .374], 0x302255, 7)
    }
  }
  m.part = 13
  m.oval([0, .067, 0], [.433, .552, .431], 0xc481ff, 7)
  m.part = 14
  m.rim([0, .067, 0], .77, .013, 0x73fcff, 36)
  return m.vertices
}

import { Forms } from '../forms.js'
import { brilliant } from '../gemstone.js'

const palette = [0x9c5fff, 0x7040e8, 0xff89fa, 0x3e9fff, 0x78ecef]

export function sculpt() {
  const m = new Forms()
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 11; j++) {
      const t = j / 10
      const x = sign * (.928 + t * 1.67)
      const y = -1.542 + .129 * Math.cos(j*2.7)
      const h = .564 + 1.211 * Math.sin(t * Math.PI) ** 2 + .711 * Math.cos(t * 19 + sign) ** 2
      const z = .523 * Math.sin(j * 3.9)
      const k = .163 + .057 * Math.sin(t * 16)
      const lean = (.132 + .314 * Math.cos(j*4.08)) * sign
      m.part = j+1
      m.rings([x, y, z], [[0, k*.917], [h * .76, k, k, lean * .76],
        [h*.817, k*.961, k*.873, lean*.831], [h * 1.02, .009, .009, lean]], palette[(j + 3 + sign) % 5], 6)
      m.rings([x, y, z+.32], [[0,k*.634],[h*.29,k*.622,k*.53,-lean*.42],
        [h*.43,.01,.01,-lean*.719]], palette[(j+1)%5], 5)
      m.part = 0
      m.rings([x, y-.177, z+.061], [[-.32,.38],[.171,.369],[.294,.211,.32,lean*.41]], 0x302255, 7)
    }
  }
  m.part = 13
  brilliant(m, .506, .416, 0xa646ed)
  m.part = 14
  m.rim([0, 0, 0], .77, .012, 0x73fcff, 60)
  for (let i = 0; i < 6; i++) {
    const a = i / 3 * Math.PI
    m.oval([.77*Math.cos(a),.77*Math.sin(a),0], [.033,.033,.033], 0x73fcff)
  }
  m.part = 15
  m.rim([0, 0, 0], .887, .007, 0x809cff, 60)
  return m.vertices
}

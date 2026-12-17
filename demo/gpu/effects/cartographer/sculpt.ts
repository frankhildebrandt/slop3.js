import { Forms } from '../forms.js'
import type { XYZ } from '../model.js'

const wood = 0x84381e, gold = 0xffc762, cream = 0xffedb5, red = 0xf03722, tar = 0x312133

/** Rig both edges of a billowing sail to the yard above it. */
function sail(m: Forms, x: number, y: number, top: number, w: number) {
  m.rod([x-w, top, 0], [x+w, top, 0], .014, wood)
  const point = (i: number, side: number): XYZ => {
    const t = i / 10, wind = Math.sin(t * Math.PI)
    return [x + w * (side * (1.1 - t * .24) + wind * .21), y + t * (top-y), .018 + wind * .152]
  }
  for (let k = 0; k < 10; k++) {
    m.quad(point(k, -1), point(k, 1), point(k+1, 1), point(k+1, -1), k === 4 ? red : cream)
  }
  for (const side of [-1, 1]) m.rod(point(0, side), [x, y-.094, .046], .006, tar, 5)
}

export function sculpt() {
  const m = new Forms()
  m.rings([0, 0, 0], [[-.188, .474, .078], [-.082, .701, .254], [.121, .87, .323]], wood, 28)
  for (const y of [-.047, .089, .153]) {
    const r = .812 + y * .551
    m.rings([0, y, 0], [[-.014, r, r*.381], [.016, r, r*.381]], gold, 32)
  }
  m.rings([0, .16, 0], [[0, .835, .294], [.013, .823, .29]], 0xac5e36, 28)
  m.box([-.57, .169, 0], [.271, .192, .331], tar, .032)
  m.box([-.57, .281, 0], [.317, .062, .36], gold, .026)
  m.rod([.661, .144, 0], [1.052, .39, 0], .022, wood)
  m.rod([1.052, .39, 0], [.274, .986, 0], .006, tar)
  m.face([.629, .643, 0], [.609, .269, 0], [.988, .392, 0], cream)
  for (const [x, h] of [[-.273, 1.351], [.274, 1.126]]) {
    m.rod([x, .11, 0], [x, h, 0], .023, wood, 12)
    m.part = x
    sail(m, x, .257, .684, .265)
    sail(m, x, .728, h-.119, .202)
    m.part = 0
    m.rod([x, h-.18, 0], [x, h-.124, 0], .061, gold)
    for (const side of [-1, 1]) {
      m.rod([x, h-.134, 0], [x-.112, .153, side*.289], .006, tar, 5)
      m.rod([x, h-.134, 0], [x+.112, .153, side*.289], .006, tar, 5)
    }
    m.face([x, h, 0], [x, h-.114, 0], [x-.337, h-.061, 0], red)
  }
  m.rod([-.784, .136, 0], [-.273, 1.117, 0], .007, tar)
  for (let i = -3; i <= 3; i++) {
    for (const side of [-1, 1]) {
      const z = (.317-.008*i*i)*side
      m.oval([i*.17, .03, z], [.043, .043, .031], gold)
      m.oval([i*.17, .03, z+side*.022], [.028, .028, .018], tar)
    }
  }
  return m.vertices
}

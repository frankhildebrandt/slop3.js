import type { Forms } from '../forms.js'
import { spans } from './motion.js'

const rail = 0xb9c8eb, steel = 0x3f5788, dark = 0x15204a

/** A section runs from x=0 to x=1. The vertex shader bends it to the surveyed track. */
export function bridge(m: Forms) {
  for (let i = 0; i < spans; i++) {
    m.part = i + 2
    m.box([.5, -.083, 0], [1, .088, .953], dark)
    m.box([.5, -.047, 0], [.51, .052, .784], 0x765276)
    for (const sign of [-1, 1]) {
      m.box([.5, .003, sign * .284], [1, .046, .044], rail)
      m.box([.5, -.198, sign * .41], [1, .185, .046], steel)
      m.box([.5, -.284, sign * .41], [1, .035, .105], dark)
      m.box([.5, -.142, sign * .457], [1, .018, .014], 0xdb6644)
      if (i % 2 === 0) m.box([.5, -.194, sign * .441], [.14, .166, .049], dark)
      if (i % 4 === 1) m.box([.5, -.09, sign * .481], [.327, .039, .048], 0xffda73)
    }
    if (i % 8 === 1) {
      m.box([.5, -2.083, 0], [1.01, 3.64, .341], steel)
      m.box([.5, -.335, 0], [1.24, .141, .936], dark)
      for (const s of [-1,1]) {
        m.box([.5, -2.08, .177*s], [.487, 3.64, .051], dark)
        m.box([.5, -.428, .378*s], [.93, .123, .088], steel)
        m.box([.5, -.481, .371*s], [.65, .032, .088], 0xffda73)
      }
    }
  }
  m.part = 1
  m.rod([0, -.117, -.616], [0, 1.193, -.616], .036, dark)
  m.box([0, -.134, -.47], [.116, .089, .43], steel)
  m.box([0, .978, -.616], [.184, .472, .196], dark, .056)
  for (let i = 0; i < 2; i++) {
    const y = .881 + .194 * i
    m.box([0, y + .091, -.523], [.153, .021, .112], steel)
    m.oval([0, y, -.504], [.067, .071, .043], i ? 0xff4650 : 0x61ff61)
  }
}

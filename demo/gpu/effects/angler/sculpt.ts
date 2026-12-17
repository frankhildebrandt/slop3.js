import { Forms } from '../forms.js'
import type { XYZ } from '../model.js'
import { fins, reef } from './fins.js'

const sea = 0x2961ba, plum = 0x362368, pearl = 0x96ffff, coal = 0x0b1638

export function sculpt() {
  const m = new Forms()
  m.oval([-.11, .0, 0], [1.035, .709, .639], sea, 36)
  m.oval([.231, -.29, .017], [.781, .492, .579], 0x639fde, 28)
  m.oval([.79, -.15, 0], [.345, .384, .426], plum, 24)
  m.oval([.845, -.155, .041], [.33, .319, .427], 0x1e0a32, 24)
  for (const sign of [-1, 1]) {
    const p = (x: number, y: number, z: number): XYZ => [x, y, sign * z]
    m.oval(p(.492, .231, .358), [.292, .279, .249], plum, 18)
    m.oval(p(.546, .271, .416), [.23, .228, .212], 0x56dee1, 18)
    m.oval(p(.596, .277, .463), [.179, .179, .181], coal, 18)
    m.oval(p(.671, .36, .572), [.062, .064, .057], pearl)
    m.oval(p(.6, .211, .638), [.026, .022, .014], pearl)
    for (const jaw of [-1,1]) {
      for (let i = 0; i < 6; i++) {
        const x = .739 + i*.064
        const y = -.164 + jaw * (.131 + .061*Math.sin(i * .6))
        const z = .452 - .11 * (i/5) ** 2
        m.path([[...p(x, y, z), .041, .023], [...p(x+.042, y-jaw*(.094 + .044*(i%2)), z+.015), .002, .002]], 0xdefff9, 6)
      }
    }
    for (let j = 0; j < 8; j++) {
      const x = -.901 + j * .133, y = .173 + .083 * Math.sin(j * .741)
      const z = .639 * Math.sqrt(1-((x+.11)/1.035)**2-(y/.709)**2)
      m.oval(p(x, y, z), [.032, .032, .033], pearl, 8)
    }
  }
  m.path(Array.from({ length: 19 }, (_, i) => {
    const t = Math.PI*i/18
    return [.55-.623*Math.cos(t), .582+.741*Math.sin(t)+.289*i/18, 0, .032, .032]
  }), 0x405ea6, 10)
  m.oval([1.173, .871, 0], [.146, .161, .144], pearl, 18)
  fins(m)
  reef(m)
  for (let i = 0; i < 9; i++) {
    m.part = i + 2
    m.oval([0, 0, 0], [.14, .066, .053], 0xffb255, 8)
    m.face([-.088, 0, 0], [-.216, .081, 0], [-.216, -.081, 0], 0xff773f)
    m.oval([.057, .016, .051], [.018, .018, .012], coal, 6)
  }
  return m.vertices
}

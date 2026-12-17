import { Model, type XYZ } from '../model.js'
import { tail, wing } from './plumage.js'

const ivory = 0xfff2d9, gold = 0xffb52c, umber = 0x853724, black = 0x201428

/** Keep the hooked bill, brows and ruff on the body while each wing flexes independently. */
export function sculpt() {
  const m = new Model()
  tail(m)
  m.oval([0, .05, -.042], [.248, .221, .682], umber, 24)
  m.part = 2
  m.oval([0, .108, .428], [.222, .207, .308], ivory, 24)
  m.oval([0, .139, .561], [.21, .202, .254], ivory, 28)
  for (let i = -5; i < 6; i++) {
    const a = i * .317
    const x = Math.sin(a), y = Math.cos(a)
    m.path([[.139 * x, .111 + .132 * y, .496, .084, .068],
      [.196 * x, .117 + .172 * y, .341, .06, .049],
      [.244 * x, .142 + .172 * y, .136 + .091 * Math.abs(x), .004, .008]], i % 2 ? ivory : 0xf8e4cb)
  }
  m.path([[0, .103, .671, .12, .103], [0, .125, .805, .102, .089],
    [0, .093, .93, .052, .048], [0, .049, .957, .03, .028], [0, -.024, .936, .005, .006]], gold, 16)
  m.path([[0, .028, .681, .083, .039], [0, .037, .818, .092, .039], [0, .026, .913, .025, .014]], 0xe67519, 12)
  for (const sign of [-1, 1]) {
    const p = (x: number, y: number, z: number): XYZ => [x * sign, y, z]
    m.oval(p(.169, .16, .69), [.043, .048, .052], black, 16)
    m.oval(p(.188, .159, .698), [.033, .036, .037], gold, 16)
    m.oval(p(.201, .16, .709), [.026, .027, .023], black, 12)
    m.oval(p(.218, .171, .713), [.009, .009, .009], ivory)
    m.path([[...p(.185, .231, .587), .031, .026], [...p(.191, .204, .685), .04, .03],
      [...p(.124, .161, .792), .028, .016]], ivory, 12)
    m.oval(p(.094, .145, .826), [.007, .01, .024], 0x642821)
    m.rod(p(.087, .055, .787), p(.049, .045, .91), .007, 0x733222, 6)
    wing(m, sign)
    m.part = 2
  }
  return m.vertices
}

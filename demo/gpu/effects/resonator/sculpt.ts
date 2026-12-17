import { Forms } from '../forms.js'

const brass = 0xffb64c, gunmetal = 0x4b3b64, jet = 0x162338
const colors = [0xff375e, 0xfd5683, 0xff915f, 0xffda73, 0x91fcee, 0x56deff, 0x6da4ff, 0x9b7cf9, 0xf777ed]

/** Flared brass stops, a dark cylindrical shell, a thin glass core and a freely sliding ring. */
export function sculpt() {
  const m = new Forms()
  for (const sign of [-1, 1]) {
    const x = sign * 2.19
    m.rings([x, -.93, 0], [[0, .306], [.11, .33], [.133, .26], [.254, .223]], brass)
    m.rod([x, -.87, 0], [x, -.5, .012], .159, gunmetal)
    m.rod([x, -.66, -.14], [x, -.66, .72], .138, brass)
    m.oval([x, -.66, .754], [.155, .155, .123], jet)
  }
  m.box([0, -.62, 0], [4.5, .44, .54], gunmetal)
  m.box([0, -.62, .279], [4.31, .213, .058], jet)
  for (const h of [-.792, -.46]) m.box([0, h, 0], [4.61, .043, .71], brass)
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * .461, h = 1.715 - (i - 4) ** 2 * .078
    m.part = 0
    m.rings([x, -.434, 0], [[0, .214], [.097, .213], [.124, .168], [.26, .159], [.314, .197]], brass)
    m.rings([x, -.201, 0], [[0, .179], [.121, .18]], jet)
    m.rings([x, h, 0], [[-.11, .191], [0, .179], [.115, .142], [.197, .088], [.261, .088]], brass)
    for (const sign of [-1, 1]) m.rod([x + sign * .154, -.21, 0], [x + sign * .154, h, 0], .032, gunmetal)
    m.part = i + 1
    m.rings([x, 0, 0], [[-.115, .126], [h - .14, .127], [h - .114, .087]], colors[i], 20)
    m.oval([x, -.62, .336], [.068, .068, .037], colors[i])
    m.part = 11 + i
    m.rings([x, 0, 0], [[-.052, .186], [-.029, .21], [.028, .211], [.05, .186]], brass)
    m.part = 21 + i
    m.oval([x, h + .33, .0], [.05, .05, .05], colors[i])
  }
  return m.vertices
}

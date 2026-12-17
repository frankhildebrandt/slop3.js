import { Forms } from '../forms.js'

const brass = 0xffb64c, gold = 0xffd989, copper = 0xad5a29, jet = 0x11182a
const colors = [0xff3055, 0xff508f, 0xff7124, 0xffcf46, 0x39fde2, 0x20ceff, 0x4d83ff, 0x9b58ff, 0xff4cdd]

function pedestal(m: Forms) {
  m.box([0, -.62, 0], [4.57, .418, .678], 0x302437, .086)
  m.box([0, -.617, .326], [4.31, .239, .071], copper, .035)
  m.box([0, -.617, .347], [4.23, .197, .064], jet, .031)
  for (const y of [-.794, -.448]) m.box([0, y, 0], [4.671, .076, .746], brass, .036)
  for (const sign of [-1, 1]) {
    const x = sign * 2.163
    m.rings([x, -.93, 0], [[0, .292], [.042, .306], [.068, .27], [.091, .203], [.26, .184]], brass)
    m.rod([x, -.639, .298], [x, -.639, .439], .184, copper, 24)
    m.rim([x, -.639, .443], .155, .025, gold, 32)
    m.oval([x, -.639, .442], [.134, .134, .093], jet, 18)
    m.rod([x, -.639, .531], [x - .046 * sign, -.535, .494], .012, gold)
  }
}

/** Flared brass stops, a dark cylindrical shell, a thin glass core and a freely sliding ring. */
export function sculpt() {
  const m = new Forms()
  pedestal(m)
  for (const [i, color] of colors.entries()) {
    const x = (i - 4) * .461, h = 1.715 - (i - 4) ** 2 * .078
    m.part = 0
    m.rings([x, -.424, 0], [[0, .213], [.094, .213], [.113, .16], [.239, .147], [.289, .185]], brass, 24)
    m.rings([x, -.201, 0], [[0, .179], [.121, .18]], jet, 20)
    m.rings([x, h, 0], [[-.11, .191], [0, .165], [.126, .12], [.181, .066], [.22, .066]], copper, 20)
    for (const y of [-.324, -.114, h - .09, h + .021, h + .198]) {
      const r = y > h + .1 ? .092 : y > h ? .17 : .193
      m.rings([x, y, 0], [[-.024, r-.018], [-.012, r], [.013, r], [.027, r-.018]], gold, 20)
    }
    for (const sign of [-1, 1]) {
      m.rod([x + sign * .154, -.21, 0], [x + sign * .154, h, 0], .025, brass)
      m.rod([x + sign * .098, -.21, -.107], [x + sign * .098, h, -.107], .041, jet)
    }
    m.rim([x, -.62, .387], .069, .015, brass, 20)
    m.part = i + 1
    m.rings([x, 0, 0], [[-.115, .127], [h - .085, .127]], color, 24)
    m.oval([x, -.62, .394], [.059, .059, .037], color)
    m.part = 11 + i
    m.rings([x, 0, 0], [[-.054, .186], [-.035, .211], [.034, .211], [.054, .186]], brass, 24)
    m.rings([x, 0, 0], [[-.013, .213], [.013, .213]], jet, 24)
    m.part = 21 + i
    m.oval([x, h + .293, 0], [.052, .052, .052], color, 12)
  }
  return m.vertices
}

import { Forms } from '../forms.js'

const red = 0xe42721, white = 0xfff3d9, blue = 0x10243f, glass = 0x295a7e, light = 0xffbd66
const steel = 0x869eb3, amber = 0xff9525

/** Mount an articulated hanger on four rollers. Only the carriage follows the cable slope. */
function hanger(m: Forms) {
  m.box([0, -.54, 0], [.516, .063, .362], blue, .025)
  for (const z of [-.118, .118]) {
    for (const side of [-1, 1]) m.rod([side * .226, -.532, z], [0, -.282, z], .032, blue)
    m.rod([0, -.321, z], [0, -.011, z], .044, blue)
    m.part = 3
    m.box([0, -.021, z], [.476, .077, .103], blue, .03)
    for (const x of [-.156, .156]) {
      m.rod([x, .068, z - .061], [x, .068, z + .061], .071, blue, 16)
      m.rod([x, .068, z + .06], [x, .068, z + .075], .046, steel, 16)
      m.oval([x, .068, z + .075], [.022, .022, .011], amber)
    }
    m.part = 0
  }
}

/** Extend the next spans beyond the camera and carry each saddle on a braced tower. */
function rigging(m: Forms) {
  m.part = 1
  for (const z of [-.118, .118]) {
    m.path(Array.from({ length: 97 }, (_, i) => [(i / 48 - 1) * 8.96, 0, z, .014, .014]), blue)
  }
  m.part = 2
  for (const x of [-4.48, 4.48]) {
    for (const side of [-1, 1]) {
      const z = .327 * side
      m.rod([x, -.62, 0], [x, -.064, z], .046, red)
      m.rod([x + side * .107, -.064, 0], [x + side * .294, -5.46, 0], .052, blue)
      for (let i = 0; i < 10; i++) {
        const d = .104 + i * .019
        m.rod([x + side * d, -.11 - i * .52, 0], [x - side * (d + .019), -.63 - i * .52, 0], .019, blue)
      }
    }
    m.box([x, -.075, 0], [.524, .12, .837], blue, .025)
    m.box([x, .023, -.305], [.118, .178, .138], light, .034)
    for (const dx of [-.145, .145]) {
      m.rod([x + dx, -.054, -.226], [x + dx, -.054, .226], .068, steel, 16)
    }
  }
}

export function sculpt() {
  const m = new Forms()
  m.box([0, -.998, 0], [1.046, .593, .717], glass, .077)
  m.box([0, -1.392, 0], [1.099, .355, .767], red, .081)
  m.box([0, -1.561, 0], [1.034, .084, .705], blue, .04)
  m.box([0, -.68, 0], [1.124, .162, .804], red, .056)
  m.box([0, -.6, 0], [1.079, .097, .765], white, .048)
  m.box([0, -1.263, 0], [1.101, .053, .773], white, .026)
  for (const x of [-.499, -.168, .168, .499]) {
    m.box([x, -.99, 0], [.051, .536, .726], blue, .022)
    m.box([x, -.99, .363], [.02, .497, .019], steel)
    if (Math.abs(x) < .4) m.box([x, -1.384, .382], [.012, .303, .014], blue)
  }
  for (const side of [-1, 1]) {
    m.box([side * .526, -.963, 0], [.024, .571, .043], blue)
    m.rod([side * .529, -1.162, -.34], [side * .529, -1.162, .34], .013, steel)
    m.rod([side * .418, -1.414, .349], [side * .418, -1.414, .409], .079, blue, 18)
    m.oval([side * .418, -1.414, .414], [.058, .058, .026], light, 16)
    m.box([side * .277, -.68, .404], [.211, .027, .012], white)
    m.rod([side * .217, -1.327, .387], [side * .217, -1.40, .387], .014, steel)
  }
  hanger(m)
  rigging(m)
  return m.vertices
}

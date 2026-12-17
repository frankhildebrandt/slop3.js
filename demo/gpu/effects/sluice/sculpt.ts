import { Forms } from '../forms.js'

const bronze = 0xc36a3c, brass = 0xffca71, iron = 0x224055, water = 0x12d5f3
const cell = .33

function dial(m: Forms, x: number, part: number) {
  const y = 1.501
  m.rod([x, y, .448], [x, y, .553], .231, iron, 28)
  m.rim([x, y, .546], .225, .029, brass, 36)
  m.rod([x, y, .551], [x, y, .563], .196, 0xffe6a4, 32)
  for (let i = -6; i <= 6; i++) {
    const t = i*.349, dx = Math.sin(t), dy = Math.cos(t)
    m.rod([x+.149*dx, y+.149*dy, .569], [x+.18*dx, y+.18*dy, .569], .009, i > 4 ? 0xdf3027 : iron, 5)
  }
  m.part = part
  m.rod([x, y-.046, .574], [x, y+.159, .574], .015, 0xc52c24)
  m.oval([x, y, .579], [.035, .035, .018], iron)
  m.part = 0
}

export function sculpt() {
  const m = new Forms()
  for (const y of [-1.482, 1.482]) {
    m.box([0, y, 0], [4.67, .194, .971], bronze, .053)
    m.box([0, y + Math.sign(y) * .087, 0], [4.75, .054, 1.03], brass, .026)
    for (let i = -7; i <= 7; i++) {
      m.rod([i * .311, y, .47], [i * .311, y, .508], .041, iron, 6)
      m.oval([i * .311, y, .508], [.031, .031, .015], brass, 8)
    }
  }
  for (const side of [-1, 1]) {
    const x = side*2.206
    for (const z of [-.349, .349]) {
      m.rod([x, -1.51, z], [x, 1.526, z], .098, bronze, 16)
      for (const y of [-1.32, -.638, .662, 1.32]) {
        m.rings([x, y, z], [[-.059, .101], [-.043, .131], [.043, .131], [.059, .101]], brass)
      }
    }
    for (let i = -4; i <= 4; i++) m.rod([side * 2.25, cell * i, .395], [side * 2.063, cell * i, .395], .019, brass)
    m.box([x*.812, -1.643, 0], [.51, .16, .908], iron, .07)
    dial(m, side * 1.19, side < 0 ? -4 : -5)
  }
  m.box([0, .979, .01], [.309, 1.135, .751], iron, .043)
  for (const x of [-.131, .131]) m.rod([x, .427, .375], [x, 1.411, .375], .021, brass)
  m.part = -1
  m.box([0, -.521, 0], [.262, 1.911, .701], bronze)
  for (const x of [-.118, .118]) m.box([x, -.521, .371], [.035, 1.894, .042], brass)
  m.part = -3
  m.rim([0, 0, .531], .31, .038, 0xd54324)
  for (let i = 0; i < 6; i++) {
    const t = i * Math.PI / 3
    m.rod([0, 0, .531], [.31 * Math.cos(t), .31 * Math.sin(t), .531], .022, brass)
  }
  m.rod([0, 0, .349], [0, 0, .539], .074, iron)
  m.oval([0, 0, .549], [.084, .084, .058], brass)
  m.rod([.31, 0, .531], [.31, 0, .704], .044, iron)
  m.oval([.31, 0, .724], [.061, .061, .045], brass)
  m.part = -2
  m.box([-1.65, -1.57, .034], [.32, .196, .703], brass, .033)
  m.box([-1.65, -2.398, 0], [.232, 1.552, .616], iron)
  for (let i = 0; i < 117; i++) {
    m.part = i + 1
    m.box([(i % 13 - 6)*cell, (Math.floor(i / 13) - 4.5)*cell, 0], [cell, cell, .531], water)
  }
  return m.vertices
}

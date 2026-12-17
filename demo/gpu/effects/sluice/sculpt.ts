import { Forms } from '../forms.js'

const bronze = 0xc36a3c, brass = 0xffca71, iron = 0x224055, water = 0x12d5f3
const cell = .33

export function sculpt() {
  const m = new Forms()
  for (const y of [-1.482, 1.482]) {
    m.box([0, y, 0], [4.67, .132, .971], bronze)
    m.box([0, y + Math.sign(y) * .056, 0], [4.75, .04, 1.03], brass)
    for (let i = -7; i <= 7; i++) m.oval([i * .311, y, .49], [.038, .038, .022], brass, 8)
  }
  for (const side of [-1, 1]) {
    m.rod([side*2.206, -1.51, 0], [side*2.206, 1.526, 0], .121, bronze)
    for (let i = -4; i <= 4; i++) m.rod([side * 2.25, cell * i, .395], [side * 2.063, cell * i, .395], .019, brass)
    m.rim([side * 1.19, 1.533, .276], .197, .028, brass)
    m.box([side * 1.19, 1.533, .276], [.033, .379, .032], bronze)
  }
  m.box([0, .979, .01], [.259, 1.135, .721], iron)
  m.part = -1
  m.box([0, -.521, 0], [.262, 1.911, .701], bronze)
  for (const x of [-.118, .118]) m.box([x, -.521, .371], [.035, 1.894, .042], brass)
  m.rim([0, -.371, .432], .314, .046, bronze)
  for (let i = 0; i < 6; i++) {
    const t = i * Math.PI / 3
    m.rod([0, -.371, .432], [.314 * Math.cos(t), -.371 + .314 * Math.sin(t), .432], .026, brass)
  }
  m.oval([0, -.371, .432], [.098, .098, .081], brass)
  m.part = -2
  m.box([-1.65, -1.57, .034], [.32, .196, .703], brass)
  m.box([-1.65, -2.251, 0], [.2, 1.327, .616], iron)
  for (let i = 0; i < 117; i++) {
    m.part = i + 1
    m.box([(i % 13 - 6)*cell, (Math.floor(i / 13) - 4.5)*cell, 0], [cell, cell, .531], water)
  }
  return m.vertices
}

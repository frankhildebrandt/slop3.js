import { Forms } from '../forms.js'

const red = 0xff4029, white = 0xffead1, iron = 0x182338, glow = 0xffe46a

export function sculpt() {
  const m = new Forms()
  for (let i = 0; i < 5; i++) {
    const y = -.941 + .335 * i
    m.rings([0, y, 0], [[0, .344 - .031*i], [.335, .313 - .031*i]], i % 2 ? red : white, 24)
    m.oval([0, y + .169, .315 - .031*i], [.056, .087, .035], iron, 10)
  }
  m.rings([0, .711, 0], [[0, .196], [.092, .352], [.131, .353]], iron)
  m.rings([0, .826, 0], [[0, .171], [.322, .171]], glow)
  m.rings([0, 1.15, 0], [[0, .233], [.033, .25], [.207, .03]], red)
  m.rod([0, 1.33, 0], [0, 1.476, 0], .022, iron)
  m.oval([0, 1.487, 0], [.029, .034, .029], glow)
  for (let i = 0; i < 12; i++) {
    const x = .324 * Math.cos(i*Math.PI/6), z = .324 * Math.sin(i*Math.PI/6)
    m.rod([x, .824, z], [x, .97, z], .012, iron)
    if(i % 2) m.rod([x*.551, .81, z*.551], [x*.551, 1.18, z*.551], .013, iron)
  }
  for (let i = 0; i < 12; i++) {
    const t = i*Math.PI/6, b = t + Math.PI/6
    m.rod([.324*Math.cos(t), .969, .324*Math.sin(t)], [.324*Math.cos(b), .969, .324*Math.sin(b)], .014, iron)
  }
  m.box([-.536, -.679, 0], [.612, .44, .527], white)
  m.box([-.536, -.456, 0], [.712, .099, .579], red)
  m.box([-.582, -.683, .273], [.112, .203, .019], glow)
  for (let j = 0; j < 31; j++) {
    m.part = 1 + j
    m.rings([0, 0, 0], [[-1.42, .373], [-.183, .265], [0, .157]], j % 3 === 1 ? 0x334267 : 0x233359, 7)
  }
  return m.vertices
}

import { Forms } from '../forms.js'
import { rocks } from './motion.js'

const red = 0xff4029, white = 0xffead1, iron = 0x182338, glow = 0xffe46a, gold = 0xdd9746

/** The keeper's cottage sits on the same stone foundation as the tower. */
function cottage(m: Forms) {
  m.box([-.373, -1.133, 0], [1.451, .547, .834], 0x414559, .071)
  m.box([-.617, -.69, 0], [.663, .42, .524], white, .014)
  m.box([-.83, -.408, -.043], [.087, .382, .098], 0x632d36)
  m.box([-.83, -.226, -.043], [.122, .036, .124], iron)
  for (const s of [-1, 1]) {
    const z = .327*s
    m.quad([-1.023,-.503,z],[-.224,-.503,z],[-.224,-.291,0],[-1.023,-.291,0],red)
    m.rod([-1.023,-.503,z],[-.224,-.503,z],.026,iron)
    m.face([-.943,-.48,z],[-.943,-.319,0],[-.943,-.48,-z],white)
    for (let i = 0; i < 2; i++) {
      const x = -.777+.268*i
      m.box([x,-.659,.268*s],[.159,.169,.028],iron)
      m.box([x,-.659,.287*s],[.121,.131,.021],glow)
      m.box([x,-.659,.304*s],[.012,.133,.012],iron)
    }
  }
  m.box([-.966,-.737,0],[.051,.286,.167],iron)
  m.box([-.995,-.689,0],[.023,.116,.111],glow)
  m.rod([-1.03,-.291,0],[-.322,-.291,0],.024,iron)
}

export function sculpt() {
  const m = new Forms()
  cottage(m)
  for (let i = 0; i < 5; i++) {
    const y = -.941 + .335 * i
    m.rings([0, y, 0], [[0, .344 - .031*i], [.335, .313 - .031*i]], i % 2 ? red : white, 36)
    const z = .321 - .031*i
    m.oval([0, y + .169, z], [.056, .087, .031], iron, 14)
    m.oval([0, y + .169, z+.023], [.032, .062, .021], i%2 ? 0x182338 : glow, 12)
  }
  m.rings([0, .711, 0], [[0, .196], [.092, .352], [.131, .353]], iron, 32)
  m.rings([0, .826, 0], [[0, .171], [.322, .171]], glow, 32)
  m.rings([0, 1.132, 0], [[0, .216], [.051, .251]], iron, 32)
  m.rings([0, 1.177, 0], [[0, .253], [.048, .216], [.186, .049]], red, 32)
  m.rod([0, 1.33, 0], [0, 1.516, 0], .014, iron)
  m.oval([0, 1.381, 0], [.054, .061, .054], gold)
  for (let i = 0; i < 16; i++) {
    const t = i*Math.PI/8, b = t + Math.PI/8
    const x = .324 * Math.cos(t), z = .324 * Math.sin(t)
    m.rod([x,.824,z], [x,.989,z], .009, iron, 5)
    if(i % 2) m.rod([x*.551,.81,z*.551], [x*.551,1.18,z*.551], .013, iron)
    for (const y of [.903,.989]) m.rod([x,y,z],[.324*Math.cos(b), y, .324*Math.sin(b)], .012, iron, 5)
  }
  for (let j = 0; j < rocks; j++) {
    m.part = 1 + j
    const tip = .128+.058*Math.cos(j)
    const offset = .129*Math.sin(4.32*j)
    m.rings([0,0,0], [[-1.37,.364],[-.257,.328,.271,-offset],[-.108,.239,.23,offset],[0,tip,.126,offset]],
      j % 3 === 1 ? 0x334267 : 0x233359, 6 + j%3)
  }
  return m.vertices
}

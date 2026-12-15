import { Model, type XYZ } from '../model.js'

const slate = 0x29456a, bone = 0xe9e7dd
const spine = [
  [-1.96,-.35,.055,.051],[-1.65,-.29,.12,.09],[-1.3,-.17,.204,.155],[-.85,-.065,.31,.238],
  [-.4,-.009,.426,.336],[.1,0,.502,.411],[.59,.002,.533,.472],[.89,.002,.483,.472],
  [1.23,.018,.405,.424],[1.542,.073,.286,.34],[1.766,.093,.194,.237],[1.89,.141,.115,.116],[1.935,.149,.047,.018],
]

/** A long pectoral fin on each side, flukes on a narrow peduncle, and ventral grooves below the jaw. */
export function humpback() {
  const m = new Model()
  const body = (index: number, j: number): XYZ => {
    const [x,y,h,r] = spine[index]
    const a = j*Math.PI/14
    return [x, y+h*Math.cos(a), r*Math.sin(a)]
  }
  for (let i = 1; i < spine.length; i++) for (let j = 0; j < 28; j++) {
    const stripe = Math.abs(j+.5-14)
    const pale = stripe < (i < 5 ? 2 : i < 8 ? 4 : 7)
    m.quad(body(i-1,j),body(i-1,j+1),body(i,j+1),body(i,j),pale ? bone : slate)
  }
  m.path([[-.823,.193,0,.21,.084],[-.961,.352,0,.115,.055],[-1.14,.412,0,.006,.011]],slate)
  m.oval([.87,.487,.0],[.114,.019,.071],0x091a34)
  for (const s of [-1,1]) {
    m.part = 1
    m.path([[-1.89,-.337,.0,.111,.07],[-2.062,-.31,s*.34,.294,.072],
      [-2.19,-.219,s*.74,.225,.041],[-2.513,-.086,s*1.06,.014,.014]],slate,12)
    m.part = 2
    m.path([[.29,-.204,.36*s,.183,.092],[.17,-.287,.634*s,.186,.106],[-.124,-.47,.951*s,.168,.073],
      [-.404,-.601,1.15*s,.124,.053],[-.602,-.702,1.264*s,.031,.016]],bone,12)
    m.part = 3
    m.oval([.846,.008,.47*s],[.076,.049,.029],0x17243b)
    m.oval([.86,.01,.492*s],[.032,.034,.013],0xb79962)
    m.oval([.867,.01,.5*s],[.024,.026,.012],0x050c1a)
    m.oval([.878,.019,.511*s],[.009,.009,.008],0xffffff,8)
    for (let i = 7; i < spine.length-1; i++) {
      m.rod(body(i,7*s),body(i+1,7*s),.015,0x091832,6)
      for (const j of [2,5]) {
        const pos = body(i,s*j)
        m.oval(pos,[.032,.028,.028],0x66809a,8)
      }
    }
  }
  return m.vertices
}

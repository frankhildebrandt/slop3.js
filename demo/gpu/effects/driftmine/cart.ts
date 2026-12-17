import { Forms } from '../forms.js'
import type { XYZ } from '../model.js'

const iron = 0x425881, rim = 0x242e46, ochre = 0xd36024, bright = 0xffb124, hide = 0x60394a

function crate(m: Forms, y: number, h: number, r: number, ink: number) {
  const p = (x: number, dy: number, z: number): XYZ => [x*r,y+dy*h,z*r*1.122]
  for (const s of [-1,1]) {
    m.quad(p(-s,0,s),p(s,0,s),p(s,1,s),p(-s,1,s),ink)
    m.quad(p(s,0,s),p(s,0,-s),p(s,1,-s),p(s,1,s),ink)
  }
  m.quad(p(-1,1,1),p(1,1,1),p(1,1,-1),p(-1,1,-1),ink)
}

function helmet(m: Forms) {
  m.rings([0,.747,0],[[0,.634,.584],[.067,.649,.594],[.081,.563,.526],
    [.287,.494,.492],[.414,.332,.324],[.465,.156,.156]],bright,20)
  m.rings([0,.821,0],[[0,.585,.56],[.109,.556,.532]],ochre,20)
  m.rod([0,.952,.402],[0,.952,.599],.193,rim,20)
  m.rod([0,.952,.597],[0,.952,.648],.149,bright,20)
  m.rim([0,.952,.651],.161,.016,0xe29b44,28)
  for (const sign of [-1, 1]) {
    m.rod([sign*.315,1.103,.258],[sign*.343,.897,.389],.026,0xfed362)
    for (let i=0;i<5;i++) {
      const a = sign * (.43+i*.229)
      m.oval([.569*Math.sin(a),.886,.545*Math.cos(a)],[.018,.018,.018],bright,8)
    }
  }
  m.part = 2
  m.oval([0,.952,.657],[.125,.125,.049],0xfffbbb,16)
}

export function cart() {
  const m = new Forms()
  m.box([0,-.828,0],[1.247,.164,1.39],iron,.033)
  m.box([0,-.851,.701],[.833,.12,.099],rim,.028)
  m.rod([0,-.834,.744],[0,-.834,.871],.081,iron)
  m.rim([0,-.881,.942],.128,.031,0xbd7539,22)
  for (const s of [-1,1]) for (const z of [-.491,.491]) {
    m.rod([s*.484,-.956,z],[s*.716,-.956,z],.246,rim,16)
    m.rod([s*.71,-.956,z],[s*.738,-.956,z],.16,iron,16)
    m.rod([s*.72,-.956,z],[s*.776,-.956,z],.077,bright,10)
  }
  for (let i=0;i<3;i++) {
    const r = .591+i*.054, y = -.76+i*.257
    crate(m,y,.257,r,i%2 ? 0xdf682a : ochre)
    crate(m,y-.012,.04,r+.02,iron)
    for (const s of [-1,1]) {
      m.oval([s*(r-.11),y+.122,r*1.122],[.047,.047,.03],bright)
      for (const side of [-1,1]) m.oval([side*r,y+.122,s*(r-.11)],[.031,.047,.047],bright,8)
    }
  }
  for (const sign of [-1,1]) {
    const x = sign*.543
    m.rod([sign*.484,-.787,.711],[sign*.612,.087,.838],.052,iron,10)
    m.rod([x,-.384,.789],[x,-.384,.867],.101,rim)
    m.rim([x,-.384,.873],.083,.014,bright,16)
    m.part = 3
    m.oval([x,-.384,.873],[.072,.072,.036],0xffda73)
    m.part = 0
  }
  m.box([0,-.392,.791],[.463,.325,.076],rim,.032)
  m.rim([0,-.392,.838],.133,.014,bright,24)
  for (const side of [-1,1]) {
    m.rod([side*.072,-.321,.844],[-side*.072,-.463,.844],.016,0xffd883)
    m.rod([side*.009,-.293,.844],[side*.103,-.381,.844],.022,0xffd883)
  }
  crate(m,-.008,.096,.771,rim)
  crate(m,.078,.042,.776,iron)
  m.oval([0,.117,.012],[.481,.342,.38],hide)
  m.part = 1
  m.oval([0,.539,0],[.547,.51,.478],hide,22)
  for (const s of [-1,1]) {
    m.oval([s*.485,.564,-.112],[.135,.14,.085],0x854b50)
    m.part = 0
    m.oval([s*.423,.113,.729],[.163,.131,.173],hide)
    for (let i=-1;i<=1;i++) m.oval([s*.411+i*.081,.052,.875],[.031,.061,.051],0xffdcc0,8)
    m.part = 1
    m.oval([s*.225,.562,.417],[.218,.202,.074],rim,16)
    m.oval([s*.225,.562,.455],[.187,.176,.072],bright,16)
    m.rim([s*.225,.562,.515],.165,.019,0xfbd362,28)
    m.oval([s*.225,.562,.484],[.151,.145,.064],0x14133e,16)
    m.oval([s*.225-.049,.628,.542],[.059,.045,.015],0xa5f6ff)
    m.oval([s*.225+.029,.554,.556],[.023,.023,.009],0xf2fbff,8)
  }
  m.oval([0,.376,.484],[.226,.156,.166],0xf4b88c)
  m.oval([0,.421,.642],[.117,.076,.064],0xef7973)
  helmet(m)
  return m.vertices
}

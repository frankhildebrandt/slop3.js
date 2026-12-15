import { Model, type XYZ } from '../model.js'

const iron = 0x425881, rim = 0x242e46, ochre = 0xd36024, bright = 0xffb124, hide = 0x60394a

function crate(m: Model, y: number, h: number, r: number, ink: number) {
  const p = (x: number, dy: number, z: number): XYZ => [x*r,y+dy*h,z*r*1.122]
  for (const s of [-1,1]) {
    m.quad(p(-s,0,s),p(s,0,s),p(s,1,s),p(-s,1,s),ink)
    m.quad(p(s,0,s),p(s,0,-s),p(s,1,-s),p(s,1,s),ink)
  }
  m.quad(p(-1,1,1),p(1,1,1),p(1,1,-1),p(-1,1,-1),ink)
}

function helmet(m: Model) {
  m.rings([0,.747,0],[[0,.634,.584],[.067,.649,.594],[.081,.563,.526],
    [.287,.494,.492],[.414,.332,.324],[.465,.156,.156]],bright,20)
  m.rings([0,.821,0],[[0,.585,.56],[.109,.556,.532]],ochre,20)
  m.rod([0,.952,.402],[0,.952,.599],.193,rim,20)
  m.rod([0,.952,.597],[0,.952,.648],.149,bright,20)
  m.part = 2
  m.oval([0,.952,.657],[.125,.125,.049],0xfffbbb,16)
}

export function cart() {
  const m = new Model()
  crate(m,-.91,.164,.616,iron)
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
      m.oval([-r,y+.122,s*(r-.11)],[.031,.047,.047],bright)
    }
  }
  crate(m,-.008,.096,.771,rim)
  crate(m,.078,.042,.776,iron)
  m.oval([0,.117,.012],[.481,.342,.38],hide)
  m.part = 1
  m.oval([0,.539,0],[.547,.51,.478],hide,22)
  for (const s of [-1,1]) {
    m.oval([s*.485,.564,-.112],[.135,.14,.085],0x854b50)
    m.oval([s*.423,.113,.729],[.163,.131,.173],hide)
    for (let i=-1;i<=1;i++) m.oval([s*.411+i*.081,.052,.875],[.031,.061,.051],0xffdcc0,8)
    m.oval([s*.225,.562,.417],[.218,.202,.074],rim,16)
    m.oval([s*.225,.562,.455],[.187,.176,.072],bright,16)
    m.oval([s*.225,.562,.484],[.151,.145,.064],0x14133e,16)
    m.oval([s*.225-.049,.628,.542],[.059,.045,.015],0xa5f6ff)
    m.oval([s*.225+.029,.554,.556],[.023,.023,.009],0xf2fbff,8)
  }
  m.oval([0,.376,.484],[.226,.156,.166],0xf4b88c)
  m.oval([0,.421,.642],[.117,.076,.064],0xef7973)
  helmet(m)
  return m.vertices
}

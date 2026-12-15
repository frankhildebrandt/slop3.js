import { Model, type XYZ } from '../model.js'

const brass = 0xe09238, gold = 0xffc783, iron = 0x293548, bronze = 0x955023
const origin: XYZ = [0,0,0]

/** The glass is shaded in the flame pass. The cage has open sides and a wire bail. */
export function lantern() {
  const m = new Model()
  m.rings(origin,[[-1.31,.63],[-1.23,.665],[-1.16,.65],[-1.14,.591],[-.985,.548],[-.9,.488]],iron,32)
  m.rings(origin,[[-1.22,.667],[-1.19,.674],[-1.164,.662]],brass,32)
  m.rings(origin,[[-.964,.532],[-.909,.589],[-.817,.55],[-.754,.41],[-.645,.318]],brass,32)
  m.rings(origin,[[-.793,.519],[-.769,.535],[-.744,.528]],gold,32)
  m.rings(origin,[[-.671,.36],[-.59,.374],[-.549,.308],[-.53,.171]],bronze,24)
  m.rod([0,-.54,0],[0,-.445,0],.168,iron,20)
  m.rings(origin,[[.565,.663],[.623,.674],[.731,.507],[.806,.388]],brass,32)
  m.rings(origin,[[.557,.67],[.6,.684],[.622,.674]],gold,32)
  m.rings(origin,[[.79,.4],[.971,.352],[1.032,.318]],iron,24)
  m.rings(origin,[[.96,.464],[1.012,.464],[1.086,.29],[1.112,.114]],brass,32)
  m.oval([0,1.14,0],[.098,.092,.098],gold)
  for (let i=0;i<16;i++) {
    const a = i*Math.PI/8
    m.rod([.384*Math.cos(a),.806,.384*Math.sin(a)],[.365*Math.cos(a),.95,.365*Math.sin(a)],.026,bronze,6)
    m.oval([.589*Math.cos(a),-.898,.589*Math.sin(a)],[.022,.024,.022],gold,8)
  }
  for (const s of [-1,1]) {
    m.path([[.54*s,-1.141,0,.073,.073],[.78*s,-.88,0,.076,.076],[.78*s,.721,0,.076,.076],
      [.631*s,.85,0,.076,.076],[.338*s,.85,0,.074,.074]],iron)
    m.rod([.78*s,.503,-.13],[.78*s,.503,.13],.109,brass,14)
    m.oval([.78*s,.503,.132],[.063,.063,.041],gold)
    m.path([[.78*s,.519,0,.023,.023],[.854*s,1.009,0,.023,.023],
      [.683*s,1.385,0,.023,.023],[.401*s,1.59,0,.023,.023],[0,1.69,0,.023,.023]],brass)
    m.path([[.439*s,-.762,.217,.018,.018],[.56*s,-.423,.196,.018,.018],
      [.487*s,.114,.147,.018,.018],[.378*s,.575,.133,.018,.018]],gold,6)
  }
  m.part = 1
  m.rings(origin,[[-.459,.061],[-.367,.152],[-.238,.15],[-.003,.084,.076,.05],
    [.208,.041,.035,-.015],[.331,0,0,-.014]],0xffeb92,16)
  return m.vertices
}

export function moth() {
  const m = new Model()
  m.oval([0,0,0],[.025,.127,.024],0xfff2ba,8)
  for (const s of [-1,1]) {
    m.part = s
    const at = (x: number, y: number): XYZ => [s*x,y,0]
    m.quad(at(.0,.053),at(.219,.205),at(.194,.032),at(0,-.033),0xeeffee)
    m.quad(at(.0,.0),at(.196,.047),at(.12,-.096),at(.035,-.065),0xa9d3d4)
    m.face(at(.105,-.027),at(.128,-.085),at(.066,-.224),0xf6e2ff)
    m.rod(at(.0,.101),at(.074,.181),.006,0xffffff,4)
  }
  return m.vertices
}

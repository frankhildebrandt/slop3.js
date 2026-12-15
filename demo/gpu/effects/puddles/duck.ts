import { Model, type XYZ } from '../model.js'

const down = 0xffcf35, orange = 0xff7924, rubber = 0xe7472d, night = 0x152243, gold = 0xffc777

/** Ten stitched panels meet at the crown. The ribs and trailing edge follow the handle in the wind. */
function canopy(m: Model) {
  m.part = 2
  const pole: XYZ = [.097,1.56,-.15]
  const grip: XYZ = [.54,-.411,.248]
  m.rod(grip,[.57,.718,.015],.022,0xffda98)
  m.rod([.57,.718,.015],pole,.021,night)
  m.path([[.546,-.191,.214,.043,.043],[.534,-.517,.26,.043,.043],
    [.59,-.586,.275,.043,.043],[.66,-.551,.28,.039,.039],[.68,-.48,.28,.035,.035]],0x9c3625)
  m.oval([.487,-.355,.266],[.106,.114,.096],0xffb51b)
  m.oval([.097,1.58,-.15],[.054,.09,.054],gold)
  for (let panel = 0; panel < 10; panel++) {
    function point(u: number, v: number): XYZ {
      const a = (panel+u)*Math.PI/5
      const edge = Math.sin(u*Math.PI)*v*v
      const radius = 1.321 * v + .04*edge
      return [pole[0]+Math.cos(a)*radius,1.515-.529*v*v-.12*v+.087*edge,pole[2]+Math.sin(a)*radius]
    }
    for (let i = 0; i < 6; i++) {
      const u = i / 6, t = (i+1) / 6
      for (let j = 0; j < 7; j++) {
        const v = j / 7, w = (j+1) / 7
        m.quad(point(u,v),point(t,v),point(t,w),point(u,w),panel%2 ? 0xed243b : 0xff483c)
      }
      m.rod(point(u,1),point(t,1),.012,0xffe0af,5)
      m.rod(point(0,u),point(0,t),.011,0xd7253b,5)
    }
    m.oval(point(0,1),[.029,.044,.029],gold,8)
    m.rod([.325,1.083,-.057],point(0,.71),.011,night,5)
  }
}

export function duck() {
  const m = new Model()
  m.oval([0,-.455,0],[.472,.48,.38],down,20)
  m.oval([0,-.481,.201],[.373,.367,.233],0xffe884,16)
  m.oval([0,.218,0],[.555,.537,.51],down,24)
  m.path([[.116,.626,-.062,.082,.064],[-.034,.806,-.091,.083,.062],
    [-.196,.837,-.052,.007,.004]],down,10)
  m.oval([0,-.13,0],[.527,.129,.445],0x1e98ad,20)
  m.path([[.255,-.096,.34,.14,.041],[.365,-.272,.383,.12,.049],
    [.417,-.469,.321,.122,.045]],0x0d7a96)
  m.oval([0,.119,.48],[.225,.077,.17],0xe45d1b,18)
  m.oval([0,.166,.497],[.235,.079,.191],orange,18)
  for (const side of [-1,1]) {
    m.oval([side*.39,-.411,.021],[.166,.29,.29],0xffbb22,14)
    m.oval([side*.338,.157,.362],[.099,.061,.066],0xff8837)
    m.oval([side*.213,.325,.456],[.060,.082,.039],0x372537,14)
    m.oval([side*.213-.016,.358,.491],[.021,.023,.012],0xfffef6,10)
    m.oval([side*.066,.22,.578],[.018,.012,.019],0xb8471c,8)
    m.part = 1
    const center: XYZ = [side*.194,-1.05,.086]
    m.rings(center,[[-.099,.16,.235],[.026,.152,.208],[.31,.15,.142],[.345,.178,.162]],rubber)
    m.oval([side*.194,-1.055,.157],[.178,.141,.287],rubber)
    m.oval([side*.194,-1.148,.148],[.18,.066,.295],night)
    m.oval([side*.194,-.767,.086],[.169,.032,.159],gold)
    m.part = 0
  }
  canopy(m)
  return m.vertices
}

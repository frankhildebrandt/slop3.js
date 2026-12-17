import { Model } from '../model.js'

const gold = 0xffad14, yellow = 0xffcc28, red = 0xd63025, rubber = 0x202035
const steel = 0x586079, leather = 0x703530, cream = 0xffefc6

/** Cambered wings with separate tip paint, struts, rigging and a rotating two-blade propeller. */
export function plane() {
  const m = new Model()
  m.path([[0,.13,-2.18,.042,.057],[0,.096,-1.8,.11,.13],[0,0,-.41,.285,.324],
    [0,0,.34,.384,.38],[0,0,.82,.397,.395],[0,0,1.08,.321,.315]], gold, 24)
  m.oval([0,.39,-1.86],[.045,.43,.385],red,16)
  m.oval([0,.24,-1.85],[.057,.06,.33],cream)
  m.oval([0,.09,-1.77],[.75,.055,.35],yellow,20)
  for (const side of [-1,1]) {
    m.rod([0,.15,-1.56],[side*.56,.1,-1.82],.012,steel)
    m.rod([side*.10,-.19,.35],[side*.392,-.63,.57],.035,rubber)
    m.rod([side*.13,-.11,-.34],[side*.392,-.63,.57],.025,rubber)
    m.rod([side*.302,-.628,.57],[side*.455,-.628,.57],.192,rubber,16)
    m.rod([side*.46,-.628,.57],[side*.47,-.628,.57],.092,red,12)
    m.rod([side*.471,-.628,.57],[side*.48,-.628,.57],.038,cream)
    for (const [y, z, span] of [[-.18,.27,2.17],[.70,.45,2.39]]) {
      const edge = (span - .28)*side
      m.path([[0,y,z,.43,.074],[edge,y+.05,z,.376,.055]],yellow,16)
      m.path([[edge,y+.05,z,.38,.057],[side*(span-.15),y+.051,z,.361,.055],
        [side*(span-.03),y+.052,z,.252,.043],[side*span,y+.053,z,.018,.014]],red,16)
      m.rod([side*.38,y-.009,z-.389],[edge,y+.028,z-.35],.014,leather)
      m.oval([1.64*side,y+.107,z],[.25,.016,.25],red,16)
      m.oval([1.64*side,y+.12,z],[.14,.012,.14],cream,16)
    }
    for (const v of [-.25,.25]) {
      m.rod([side*.22,.18,.23+v],[side*.56,.69,.4+v],.026,rubber)
      m.rod([side*1.65,-.14,.27+v],[side*1.8,.74,.46+v],.03,leather)
      m.rod([side*1.65,-.14,.27+v],[side*.56,.69,.4+v],.008,steel)
    }
  }
  m.rod([0,0,.795],[0,0,.884],.408,cream,24)
  m.rod([0,0,.87],[0,0,1.115],.415,red,24)
  m.rod([0,0,1.112],[0,0,1.139],.347,rubber,24)
  for (let i = 0; i < 12; i++) {
    const a = i*Math.PI/6, x = Math.cos(a), y = Math.sin(a)
    m.rod([.15*x,.15*y,1.142],[.296*x,.296*y,1.142],.051,steel)
    m.oval([.37*x,.37*y,1.119],[.014,.014,.014],cream,7)
  }
  m.oval([0,.273,-.46],[.238,.087,.342],leather)
  m.oval([0,.486,-.571],[.177,.201,.173],0x8f492b,16)
  m.rod([0,.336,-.64],[0,.349,-.49],.193,red)
  for (const side of [-1,1]) {
    m.oval([side*.082,.537,-.446],[.09,.074,.048],cream)
    m.oval([side*.082,.541,-.423],[.072,.058,.043],0x274266)
    m.oval([side*.082-.02,.558,-.381],[.016,.011,.008],0xffffff)
  }
  m.part = 1
  for (const side of [-1,1]) {
    m.path([[0,side*.063,1.215,.038,.021],[.052*side,.68*side,1.215,.092,.036],
      [0,.971*side,1.215,.073,.026]],rubber,10)
    m.oval([0,.978*side,1.215],[.075,.1,.026],yellow)
  }
  m.oval([0,0,1.233],[.158,.158,.215],red,16)
  m.part = 2
  m.path([[-.12,.353,-.55,.085,.028],[-.373,.368,-.67,.081,.032],[-.395,.411,-.913,.081,.021],
    [-.519,.375,-1.315,.075,.013],[-.61,.448,-1.62,.06,.018]],0xf02532)
  return m.vertices
}

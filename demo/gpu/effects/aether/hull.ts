import { chamferedPrism } from 'slop3.js/geometry/chamfer'
import { offsetCurve, offsetPoint } from 'slop3.js/geometry/offset-curve'
import { tube, type TubeRing } from 'slop3.js/geometry/tube'

type Point = [number, number, number]

/** An airship in model space. Codes above 9 identify the two spinning outriggers. */
export function hull() {
  const data: number[] = []
  function pipe(paint: number, rings: TubeRing[], sides = 9) {
    const { indices, positions: p } = tube(rings, sides)
    for (const i of indices) data.push(p[i*3], p[i*3+1], p[i*3+2], paint)
  }
  function cabin(paint: number, y: number, height: number, width: number, depth: number, taper = 1) {
    const points = chamferedPrism({ halfWidth: width, halfDepth: depth, height, bottom: y, taper, bevel: .114 })
    for (let i = 0; i < points.length; i += 3) data.push(.14 + points[i], points[i + 1], points[i + 2], paint)
  }
  const profile = Array.from({ length: 43 }, (_, i): TubeRing => {
    const a = Math.PI * (i / 42 - .5)
    const x = .07 + 2.11 * Math.sin(a)
    const r = .018 + .774 * Math.cos(a) * (1 + .166 * x)
    return [x, 0, 0, r, r]
  })
  pipe(0, profile, 36)
  pipe(1, [[2.13,0,0,.266,.266],[2.205,0,0,.152,.152],[2.26,0,0,.035,.035]], 24)
  cabin(4, -1.22, .12, .717, .261, .74)
  cabin(2, -1.11, .212, .723, .246)
  cabin(1, -1.139, .036, .759, .26)
  cabin(1, -.914, .051, .767, .28)
  cabin(4, -.867, .098, .708, .252)
  const keel = offsetCurve(t => [1.7 * t - .72, -.77 - .46 * Math.sin(Math.PI * t), 0], 24)
  const railing = offsetCurve(t => {
    const a = t * Math.PI * 2
    return [.125 + .94 * Math.cos(a), -.862 + .138 * Math.cos(2 * a), .492 * Math.sin(a)]
  }, 62)
  for (const offset of [-.032, .032]) {
    pipe(1, railing.map(section => [...offsetPoint(section, offset), .011, .011]))
  }
  for (const side of [-1, 1]) {
    pipe(1, keel.map(row => [...offsetPoint(row, side * .198), .022, .022]))
    for (const x of [-.52, -.24, .15, .56, .81]) {
      pipe(1, [[x,-.94,.197*side,.014,.014],[x+.37*(x-.1),-.38,.53*side,.019,.019]])
    }
    for (const x of [-.58, .19]) {
      pipe(1, [[x,-.97,.12*side,.032,.032],[-.29,-.58,1.02*side,.045,.045]])
    }
    pipe(3, [[-.68,-.58,side,.082,.082],[-.39,-.58,side,.164,.164],
      [.019,-.58,side,.131,.131],[.103,-.58,side,.037,.037]], 16)
    for (let blade = 0; blade < 3; blade++) {
      const angle = blade * 2 * Math.PI / 3
      const paddle = (r: number, w: number): TubeRing =>
        [-.651, -.58 + r * Math.cos(angle), side + r * Math.sin(angle), .021, w]
      pipe(side > 0 ? 10 : 11, [paddle(.01,.029),paddle(.292,.071),paddle(.395,.054),paddle(.429,.017)], 6)
    }
    for (const vertical of [true, false]) {
      const point = (x: number, y: number, z: number): Point => vertical ? [x, y * side, z] : [x, z, y * side]
      const a = point(-2.21,.977,0), b = point(-1.65,.912,0), c = point(-.91,.07,0), d = point(-1.85,.032,0)
      for (const face of [-1,1]) {
        const ridge = point(-1.76,.478,.098*face)
        for (const [i, edge] of [a,b,c,d].entries()) {
          for (const p of [edge, [b,c,d,a][i], ridge]) data.push(...p, 5)
        }
      }
      pipe(1, [a,b,c].map(p => [...p,.022,.022]))
    }
  }
  return data
}

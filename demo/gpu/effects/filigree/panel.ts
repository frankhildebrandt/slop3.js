import { silhouetteSections } from 'slop3.js/geometry/silhouette'
import { piercedSheet } from './pierce.js'

/** Measure a fluted glass shade to fit the perforated brass and its end caps. */
function shade() {
  const levels = Array.from({ length: 33 }, (_, i) => 6*i/32-3)
  const points = levels.flatMap(y => {
    const radius = .141 + .072*Math.cos(y*Math.PI/6)
    return Array.from({ length: 24 }, (_, i) => {
      const angle = i*Math.PI/12, r = radius - .006*Math.sin(4*angle)**2
      return { x: r*Math.cos(angle), y, z: r*Math.sin(angle) }
    })
  })
  const rows = silhouetteSections(levels, (min, max) => {
    const strip = points.filter(p => p.y >= min && p.y <= max)
    const xs = strip.map(p => p.x), zs = strip.map(p => p.z)
    return { min: { x: Math.min(...xs), z: Math.min(...zs) }, max: { x: Math.max(...xs), z: Math.max(...zs) } }
  }, { narrow: .08, broad: .3, clearance: .012 })
  return (y: number) => {
    const t = (y+3)*32/6
    const i = Math.max(0, Math.min(31, Math.floor(t)))
    return .5*(rows[i].width+(t-i)*(rows[i+1].width-rows[i].width))
  }
}

/** x is the angular offset within one repeat, y the height, z the fitted radius and w the material. */
export function panel() {
  const data: number[] = []
  const radius = shade()
  const { liner, shell } = piercedSheet()
  const emit = ([x, y, r]: number[], kind: number) => data.push(x, y, r || radius(y) - (kind ? 0 : .012), kind)
  for (const [kind, faces] of [liner, shell].entries()) {
    for (const loop of faces) {
      for (let k = 1; k < loop.length - 1; k++) {
        emit(loop[0], kind)
        emit(loop[k], kind)
        emit(loop[k+1], kind)
      }
    }
  }
  for (const sign of [1, -1]) {
    const rim = radius(3*sign)
    const rings = [[2.94,rim+.002,2], [3.02,.172,2], [3.12,.178,3], [3.24,.173,2],
      [3.31,.153,2], [3.42,.149,4], [3.54,.152,2], [3.6,.153,3], [3.68,.135,2],
      [3.84,.119,2], [4.04,.098,2], [4.22,.065,2], [4.36,.041,2], [4.48,.049,3],
      [4.58,.048,3], [4.69,.021,2], [4.93,.037,5], [5.12,.031,5], [5.29,.002,5]]
    for (let i = 1; i < rings.length; i++) {
      const [a, inner] = rings[i-1], [b, outer, kind] = rings[i]
      for (let k=0; k<8; k++) {
        const x = k/4-1
        const v = [x,a*sign,inner], w = [x+.25,b*sign,outer]
        for (const p of [v,[x+.25,a*sign,inner],w,v,w,[x,b*sign,outer]]) emit(p,kind)
      }
    }
  }
  return data
}

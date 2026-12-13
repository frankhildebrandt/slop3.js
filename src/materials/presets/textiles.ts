import { cells, field, fraction, noise, smooth } from '../patterns.js'
import { preset, type PresetOptions } from './preset.js'

/** Softly irregular basket weave with alternating warp and weft. */
export function linen(options: PresetOptions = {}) {
  return preset(options, [117, 95, 70], [252, 238, 205], (u, v, seed, tone) => {
    const x = u * 42 + .24 * field(u, v, 23, 7, seed)
    const y = v * 42 + .21 * field(u, v, 8, 28, seed + 1)
    const warp = (Math.floor(x) + Math.floor(y)) & 1
    const a = Math.sin(Math.PI * fraction(x)), b = Math.sin(Math.PI * fraction(y))
    const thread = .37 * Math.max(a, b) + .63 * a * b * (warp ? a : b)
    const fuzz = noise(u, v, 433, seed + 2)
    const color = tone(.68 * thread + .48 * fuzz - .061)
    return { color, height: .11 + .61 * thread + .18 * fuzz, roughness: .96 - .14 * thread,
      occlusion: .55 + .45 * thread }
  })
}

/** Indigo twill with three warp floats crossing each pale weft thread. */
export function denim(options: PresetOptions = {}) {
  return preset(options, [17, 36, 70], [172, 204, 222], (u, v, seed, tone) => {
    const x = u * 72 + .23 * field(u, v, 17, 13, seed + 2)
    const y = v * 72 + .34 * field(u, v, 9, 38, seed + 3)
    const phase = Math.floor(x) + Math.floor(y)
    const a = Math.sin(Math.PI * fraction(x)), b = Math.sin(Math.PI * fraction(y))
    const weft = (phase & 3) === 0 ? a * b : 0
    const thread = .65 * a + .35 * b
    const slub = field(u, v, 359, 21, seed)
    const wash = noise(u, v, 13, seed + 1)
    const color = tone(.19 * thread + .47 * weft + .42 * slub + .21 * wash - .17)
    return { color, height: .2 + .38 * thread + .17 * slub + .17 * weft, roughness: .94 - .15 * wash,
      occlusion: .7 + .3 * thread }
  })
}

/** Tumbled leather with polished grain peaks and dark pores in the creases. */
export function leather(options: PresetOptions = {}) {
  return preset(options, [53, 21, 14], [169, 87, 41], (u, v, seed, tone) => {
    const crease = noise(u, v, 47, seed)
    const fold = cells(u + .018 * crease, v, 34, seed + 1)
    const raised = smooth(.01, .19, fold.boundary)
    const pore = smooth(.68, .87, noise(u, v, 301, seed + 2))
    const dye = noise(u, v, 7, seed + 3)
    const color = tone(.21 * dye + .36 * raised + .39 * crease - .24 * pore)
    return { color, height: .34 + .18 * raised + .13 * crease - .15 * pore, roughness: .68 - .28 * raised + .12 * pore,
      occlusion: .77 + .23 * raised }
  })
}

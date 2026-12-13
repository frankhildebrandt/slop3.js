import { cells, field, fraction, hashAt, noise, smooth, tint, wrap } from '../patterns.js'
import { preset, type PresetOptions } from './preset.js'

/** Bend fine growth rings around the darker eyes of knots. */
function grain(u: number, v: number, seed: number) {
  const curl = field(u, v, 6, 3, seed)
  const knot = smooth(.61, .96, curl)
  const x = u + .061 * curl + .032 * knot
  const ring = fraction(29 * x + .34 * field(x, v, 53, 3, seed + 1))
  const latewood = smooth(.55, .92, ring) * (1 - smooth(.92, 1, ring))
  const fiber = field(x, v, 513, 12, seed + 2)
  return .32 + .49 * fiber + .21 * curl - .34 * latewood - .43 * knot
}

/** Oak heartwood with fine longitudinal pores between the growth rings. */
export function oak(options: PresetOptions = {}) {
  return preset(options, [78, 39, 19], [233, 180, 106], (u, v, seed, tone) => {
    const sapwood = grain(u, v, seed)
    const pore = smooth(.77, .93, field(u, v, 337, 64, seed + 3))
    const color = tone(sapwood - pore * .45)
    return { color, height: .42 + .14 * sapwood - .13 * pore, roughness: .67 - .16 * sapwood + .16 * pore }
  })
}

/** Deep, winding furrows between scales of rough tree bark. */
export function bark(options: PresetOptions = {}) {
  return preset(options, [38, 21, 15], [181, 141, 98], (u, v, seed, tone) => {
    const x = u + .041 * field(u, v, 7, 4, seed) + .012 * noise(u, v, 25, seed + 1)
    const scale = cells(x * 5, v, 5, seed + 2)
    const plate = smooth(0, .24, scale.boundary)
    const grain = field(x, v, 329, 46, seed + 3)
    const color = tone(.11 * scale.id + .47 * plate + .53 * grain - .15)
    return { color, height: .13 + .24 * grain + plate * (.31 + .26 * scale.id), roughness: .98 - .2 * grain,
      occlusion: .43 + .57 * plate }
  })
}

/** Staggered floorboards with separate grain, stain and a bevel around each board. */
export function planks(options: PresetOptions = {}) {
  return preset(options, [67, 28, 18], [219, 148, 76], (u, v, seed, tone) => {
    const x = u * 8, column = Math.floor(x)
    const y = v * 2 + (column & 1) * .5
    const id = hashAt(wrap(column, 8), wrap(Math.floor(y), 2), 0, seed)
    const edge = Math.min(.5 - Math.abs(fraction(x) - .5), 4 * (.5 - Math.abs(fraction(y) - .5)))
    const board = smooth(.005, .032, edge)
    const sapwood = grain(u + id, v, seed + 7)
    const color = tint([28, 17, 14], tone(sapwood * .73 + .49 * id - .16), board)
    return { color, height: .15 + board * (.34 + .12 * id + .1 * sapwood), roughness: .84 - .45 * board,
      occlusion: .38 + .62 * board }
  })
}

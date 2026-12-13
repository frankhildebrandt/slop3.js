import { cells, fbm, fraction, hashAt, mix, noise, smooth, tint, wrap } from '../patterns.js'
import { preset, type PresetOptions } from './preset.js'

/** Running bond with weathered edges, recessed lime mortar and uneven fired clay. */
export function brick(options: PresetOptions = {}) {
  return preset(options, [88, 34, 25], [227, 134, 82], (u, v, seed, tone) => {
    const grain = fbm(u, v, 31, seed + 2, 4, .7)
    const y = v * 8 + .032 * grain
    const row = Math.floor(y)
    const x = u * 4 + .5 * (row & 1) + .025 * grain
    const edge = Math.min((.5 - Math.abs(fraction(x) - .5)) * 2, .5 - Math.abs(fraction(y) - .5))
    const clay = smooth(.023, .077, edge + .045 * (grain - .5))
    const id = hashAt(wrap(Math.floor(x), 4), wrap(row, 8), 0, seed)
    const mortar = tint([110, 101, 91], [216, 204, 182], grain)
    const color = tint(mortar, tone(.51 * id + .78 * grain - .14), clay)
    return { color, height: .18 + .18 * grain + clay * (.33 + .14 * id), roughness: .94 - .2 * clay,
      occlusion: .63 + .37 * clay }
  })
}

/** Polished terrazzo with irregular crushed chips and a fine aggregate. */
export function terrazzo(options: PresetOptions = {}) {
  return preset(options, [35, 64, 68], [245, 225, 196], (u, v, seed, tone) => {
    const dust = noise(u, v, 479, seed + 3)
    const chip = cells(u, v, 24, seed)
    const scatter = noise(u, v, 117, seed + 1)
    const edge = chip.boundary - .067 - .37 * chip.id
    const stone = smooth(.01, .046, edge + .048 * (scatter - .5))
    const matrix = tone(.81 + .18 * dust - .66 * smooth(.72, .87, scatter))
    const mineral = chip.id > .71 ? tint([142, 57, 39], [228, 148, 103], dust) : tone(chip.id * 1.32)
    const color = tint(matrix, mineral, stone)
    return { color, height: .48 + .016 * stone + .005 * dust, roughness: mix(.36, .16, stone) }
  })
}

/** Glazed ceramic squares with a painted rosette and a raised rim above the grout. */
export function ceramic(options: PresetOptions = {}) {
  return preset(options, [15, 55, 104], [223, 238, 229], (u, v, seed, tone) => {
    const glaze = fbm(u, v, 11, seed, 5)
    const x = fraction(u * 4) - .5, y = fraction(v * 4) - .5
    const edge = .5 - Math.max(Math.abs(x), Math.abs(y))
    const tile = smooth(.013, .042, edge)
    const radius = Math.sqrt(x * x + y * y) + .024 * (glaze - .5)
    const petal = radius - .27 - .077 * Math.cos(8 * Math.atan2(y, x))
    const border = smooth(.012, .022, Math.abs(edge - .08))
    const paint = border * (smooth(.007, .023, Math.abs(petal)) - .34 * (1 - smooth(-.04, -.02, petal)))
    const blue = tone(.05 + .76 * paint + .21 * glaze - .42 * (1 - smooth(.105, .13, radius)))
    const bloom = tint(blue, [226, 152, 66], 1 - smooth(.061, .071, radius))
    const color = tint([186, 178, 162], bloom, tile)
    return { color, height: .16 + tile * (.42 + .043 * glaze + .07 * (1 - smooth(.038, .079, edge))),
      roughness: .88 - tile * (.61 + .13 * glaze), occlusion: .7 + .3 * tile }
  })
}

import { cells, fbm, field, noise, smooth } from '../patterns.js'
import { preset, type PresetOptions } from './preset.js'

/** Sand ripples with a steep lee side and grains finer than the wind streaks. */
export function sand(options: PresetOptions = {}) {
  return preset(options, [146, 96, 53], [254, 232, 178], (u, v, seed, tone) => {
    const drift = field(u, v, 4, 7, seed)
    const phase = (v * 9 + drift * .95 + field(u, v, 9, 3, seed + 5) * .35) * Math.PI * 2
    const ridge = .5 + .41 * Math.sin(phase) - .14 * Math.sin(2 * phase)
    const grain = noise(u, v, 643, seed + 1)
    const fleck = noise(u, v, 147, seed + 2)
    const color = tone(.17 + .29 * ridge + .46 * grain + .18 * fleck - .24 * smooth(.69, .9, fleck))
    return { color, height: .27 + .34 * ridge + .12 * drift + .13 * grain, roughness: .73 + .24 * grain }
  })
}

/** Damp earth with fine silt between the raised clods and scattered dry stones. */
export function soil(options: PresetOptions = {}) {
  return preset(options, [38, 21, 14], [177, 123, 77], (u, v, seed, tone) => {
    const grit = fbm(u, v, 35, seed, 4, .74)
    const cell = cells(u + .02 * grit, v, 23, seed + 1)
    const clod = smooth(.01, .27, cell.boundary)
    const stone = smooth(.84, .95, cell.id) * (1 - smooth(.16, .27, cell.radius + grit * .06))
    const damp = noise(u, v, 5, seed + 4)
    const color = tone(.88 * grit + .18 * clod + .37 * stone - .31 * damp)
    return { color, height: .09 + .33 * grit + .24 * clod + .28 * stone, roughness: .94 - .35 * damp,
      occlusion: .62 + .38 * clod }
  })
}

/** Clusters of tufted moss with bright growing tips above the shaded roots. */
export function moss(options: PresetOptions = {}) {
  return preset(options, [23, 43, 25], [182, 190, 70], (u, v, seed, tone) => {
    const patch = fbm(u, v, 6, seed, 4)
    const growth = smooth(.32, .7, patch)
    const curl = noise(u, v, 43, seed + 4)
    const leaf = cells(u + .042 * curl, v + .062 * patch, 83, seed + 7)
    const bud = (1 - smooth(.07, .53, leaf.radius)) * (.36 + .64 * leaf.id)
    const fuzz = noise(u, v, 512, seed + 3)
    const color = tone(.42 * growth + .51 * bud + .27 * curl + .41 * fuzz - .26)
    return { color, height: .08 + .46 * growth + .28 * bud + .14 * fuzz, roughness: .98 - .17 * bud,
      occlusion: .51 + .28 * growth + .21 * bud }
  })
}

/** Wind-swept snow drifts with small, smooth ice crystals in the powder. */
export function snow(options: PresetOptions = {}) {
  return preset(options, [151, 183, 212], [255, 255, 252], (u, v, seed, tone) => {
    const drift = field(u, v + .09 * noise(u, v, 4, seed), 4, 14, seed + 1)
    const dust = fbm(u, v, 83, seed + 2, 4, .72)
    const crystal = smooth(.78, .96, noise(u, v, 419, seed + 3))
    const color = tone(.27 + .4 * drift + .47 * dust + .4 * crystal)
    return { color, height: .26 + .35 * drift + .18 * dust + .1 * crystal, roughness: .89 - .55 * crystal }
  })
}

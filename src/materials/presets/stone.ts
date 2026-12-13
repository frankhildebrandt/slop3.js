import { cells, fbm, field, noise, smooth, tint } from '../patterns.js'
import { preset, type PresetOptions } from './preset.js'

/** Polished granite with faceted mineral inclusions, quartz flecks and dark mica. */
export function granite(options: PresetOptions = {}) {
  return preset(options, [31, 32, 38], [235, 222, 209], (u, v, seed, tone) => {
    const speckle = noise(u, v, 309, seed + 4)
    const mineral = cells(u + .008 * speckle, v, 57, seed)
    const crystal = smooth(.07, .18, mineral.boundary)
    const quartz = smooth(.52, .78, noise(u, v, 26, seed + 2))
    const color = tone(.48 + crystal * (mineral.id - .5) + .58 * (speckle - .5) + .25 * quartz)
    return { color, height: .44 + .04 * crystal + .03 * speckle, roughness: .37 - .18 * quartz + .1 * speckle }
  })
}

/** Pale calcite crossed by folded, branching mineral veins. */
export function marble(options: PresetOptions = {}) {
  return preset(options, [40, 53, 67], [250, 247, 236], (u, v, seed, tone) => {
    const fold = fbm(u, v, 3, seed, 6, .54)
    const cloud = fbm(u + .2 * fold, v, 10, seed + 17, 5)
    const vein = Math.abs(Math.sin(Math.PI * (u + 2 * v + 3.3 * fold + .23 * cloud)))
    const ink = (1 - smooth(0, .11, vein)) * (.22 + .63 * cloud)
    const halo = (1 - smooth(.05, .57, vein)) * .24
    const dust = noise(u, v, 619, seed + 6)
    const color = tone(.77 + .29 * cloud + .04 * dust - halo - ink)
    return { color, height: .49 + .026 * cloud - .045 * ink, roughness: .11 + .13 * cloud + .18 * ink + .06 * dust }
  })
}

/** Split slate with rippled cleavage steps running across the grain. */
export function slate(options: PresetOptions = {}) {
  return preset(options, [20, 32, 43], [125, 150, 158], (u, v, seed, tone) => {
    const fold = fbm(u, v, 4, seed, 4)
    const y = v + .12 * fold
    const layers = field(u, y, 5, 37, seed + 1)
    const step = smooth(.38, .44, layers) * .22 + smooth(.57, .63, layers) * .19
    const grain = field(u, y, 77, 431, seed + 2)
    const color = tone(.22 * fold + .51 * grain + .65 * step)
    return { color, height: .18 + .24 * fold + step + .11 * grain, roughness: .52 + .26 * grain,
      occlusion: .71 + .29 * smooth(.2, .6, layers) }
  })
}

/** Porous basalt broken by glowing channels of molten rock. */
export function lava(options: PresetOptions = {}) {
  return preset(options, [17, 13, 18], [110, 88, 83], (u, v, seed, tone) => {
    const bump = fbm(u, v, 13, seed, 5, .66)
    const x = noise(u, v, 4, seed + 6), y = fbm(u, v, 6, seed + 7, 4)
    const crust = cells(u + .13 * x + .075 * bump, v + .19 * y, 6, seed + 2)
    const rim = smooth(.007, .12 + .13 * y, crust.boundary)
    const heat = (1 - rim) * (.19 + .62 * bump + .51 * x)
    const fire = tint([220, 34, 1], [255, 239, 65], smooth(.25, .9, heat))
    const color = tint(tone(bump + .32 * crust.id - .29), fire, smooth(.01, .56, heat))
    return { color, height: .07 + rim * (.35 + .43 * bump), roughness: .31 + .57 * rim,
      emission: Math.min(1, heat), emissionTint: fire }
  })
}

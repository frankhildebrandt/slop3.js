import { fbm, field, noise, smooth, tint } from '../patterns.js'
import { preset, type PresetOptions } from './preset.js'

/** Directional polishing striations with a second, finer pass of abrasions. */
export function brushedSteel(options: PresetOptions = {}) {
  return preset(options, [119, 130, 137], [238, 240, 242], (u, v, seed, tone) => {
    const band = field(u, v, 3, 53, seed)
    const brush = field(u, v, 11, 673, seed + 1)
    const scratch = smooth(.77, .94, field(u, v, 4, 937, seed + 2))
    const color = tone(.26 + .21 * band + .49 * brush - .29 * scratch)
    return { color, height: .47 + .042 * brush - .067 * scratch, roughness: .17 + .18 * brush + .16 * scratch,
      metalness: 1 }
  })
}

/** Copper beneath a porous verdigris patina. The oxide masks the metallic response. */
export function copper(options: PresetOptions = {}) {
  return preset(options, [131, 52, 22], [255, 191, 135], (u, v, seed, tone) => {
    const weather = fbm(u, v, 5, seed, 6, .61)
    const grain = noise(u, v, 379, seed + 1)
    const corrosion = smooth(.46, .58, weather + .12 * (grain - .5))
    const oxide = tint([18, 56, 47], [126, 208, 174], 1.82 * (weather - .41) + .44 * grain)
    const color = tint(tone(.89 - .72 * weather + .28 * grain), oxide, corrosion)
    return { color, height: .37 + .05 * grain + corrosion * (.11 + .14 * grain),
      roughness: .2 + .12 * grain + .54 * corrosion, metalness: 1 - corrosion }
  })
}

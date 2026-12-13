import { fbm, field, smooth } from '../patterns.js'
import { preset, type PresetOptions } from './preset.js'

/** Translucent water with crossing wave fronts and narrow ribbons of reflected light. */
export function water(options: PresetOptions = {}) {
  return preset(options, [9, 72, 105], [143, 233, 224], (u, v, seed, tone) => {
    const swell = field(u, v, 4, 7, seed)
    const ripple = fbm(u, v, 16, seed + 1, 5)
    const a = Math.sin(Math.PI * 2 * (3 * u + 9 * v + 1.31 * swell + .62 * ripple))
    const b = Math.sin(Math.PI * 2 * (11 * u - 7 * v + swell + 1.21 * ripple))
    const height = .31 + .12 * a + .09 * b + .23 * swell + .14 * ripple
    const crest = smooth(.71, .93, Math.min(1, Math.max(a, b)) * (.56 + .52 * swell))
    const color = tone(.77 * height + .39 * crest)
    return { color, height, roughness: .067 + .11 * ripple, alpha: .55 + .33 * crest }
  })
}

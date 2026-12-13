import { marble } from 'slop3.js/materials/presets'
import { bakeMaterial } from 'slop3.js/materials'

/** Customize a single preset and request only the maps the renderer consumes. */
export function greenMarble(size = 1024) {
  const stone = marble({ seed: 13, scale: 2, dark: [16, 40, 34], light: [166, 222, 204] })
  return bakeMaterial(stone, { width: size, maps: ['color', 'normal', 'roughness'] })
}

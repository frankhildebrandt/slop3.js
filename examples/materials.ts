import { bakeMaterial, layer, materialStrips, transform, type Sampler } from 'slop3.js/materials'
import { fbm, smooth } from 'slop3.js/materials/patterns'
import { brushedSteel, copper } from 'slop3.js/materials/presets'

/** Mix a worn metal finish from a repeating noise mask and two independent samplers. */
export function wornMetal(seed: number): Sampler {
  const metal = transform(brushedSteel({ seed }), { scale: [2, 1] })
  return layer(metal, copper({ seed }), (u, v) => smooth(.38, .65, fbm(u, v, 5, seed)))
}

export function textureSet(seed = 42) {
  return bakeMaterial(wornMetal(seed), { width: 1024, maps: ['color', 'normal', 'orm', 'height'] })
}

/** Consume one strip at a time to keep memory independent of total image height. */
export function largeTexture(seed = 42) {
  return materialStrips(wornMetal(seed), { width: 8192, height: 4096, maps: ['color', 'normal'] }, 64)
}

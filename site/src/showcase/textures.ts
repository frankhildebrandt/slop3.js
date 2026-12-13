import { bakeMaterial } from 'slop3.js/materials'
import { materialChain } from 'slop3.js/materials/modifiers'
import { brushedSteel, marble } from 'slop3.js/materials/presets'
import { source, modifiers } from '../../../examples/materials-modifiers.js'

function sunstone() {
  const colors = [
    [100, 16, 7], [241, 77, 6], [251, 166, 34], [255, 239, 181], [255, 151, 57],
    [252, 72, 1], [120, 24, 5], [255, 151, 18], [249, 209, 146], [119, 31, 8],
  ] as const
  return materialChain(source, modifiers.map(modifier => modifier.type === 'ramp' ? {
    ...modifier, stops: modifier.stops.map(({ at }, i) => ({ at, color: colors[i] })),
  } : modifier))
}

/** Stack three square tiles. Pack roughness into alpha so the GPU can sample both maps together. */
export function finishes(size: number) {
  const samplers = [
    marble({ seed: 5, dark: [23, 30, 48], light: [247, 248, 249] }),
    brushedSteel({ seed: 15 }),
    sunstone(),
  ]
  const pixels = new Uint8Array(4 * size * size * samplers.length)
  for (const [index, sample] of samplers.entries()) {
    const { color, roughness } = bakeMaterial(sample, { width: size, maps: ['color', 'roughness'] })
    for (let i = 0; i < roughness.length; i++) color[4 * i + 3] = roughness[i]
    pixels.set(color, index * 4 * size * size)
  }
  return pixels
}

import { bakeMaterial } from 'slop3.js/materials'
import { cells, fbm, noise, ramp, warp } from 'slop3.js/materials/patterns'
import type { DemoContext } from '../context.js'
import { gallery, image, preview } from './preview.js'

const palette = [[21, 24, 82], [48, 64, 173], [0, 161, 199], [142, 227, 213], [255, 241, 168]] as const

function swatch(label: string, field: (u: number, v: number) => number) {
  const { color } = bakeMaterial((u, v) => {
    const height = field(u, v)
    return { height, color: ramp(palette, height), roughness: 1 }
  }, { width: 224, maps: ['color'] as const })
  return { image: image(color), label }
}

export default function patterns(context: DemoContext) {
  const period = context.slider('Frequency', 2, 18, 6)
  const layers = context.slider('Octaves', 1, 7, 5)
  const seed = context.slider('Seed', 1, 99, 10)
  const strength = context.slider('Warp', 0, .35, .14, .01)
  preview(context, [period, layers, seed, strength], () => {
    const frequency = period(), octaves = layers(), key = seed(), amount = strength()
    const fractal = (u: number, v: number) => fbm(u, v, frequency, key, octaves, .62)
    context.stats({ Lattice: frequency + ' × ' + frequency, Octaves: octaves })
    return gallery([
      swatch('Value noise', (u, v) => noise(u, v, frequency, key)),
      swatch('Fractal noise', fractal),
      swatch('Cell borders', (u, v) => 1 - Math.sqrt(cells(u, v, frequency, key).boundary)),
      swatch('Warped ridges', (u, v) => {
        const depth = fractal(...warp(u, v, frequency, key + 31, amount))
        return 1 - Math.abs(2 * depth - 1) * 2
      }),
    ])
  })
}

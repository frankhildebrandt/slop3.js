import { cells, fbm, smooth, tint } from 'slop3.js/materials/patterns'
import type { DemoContext } from '../context.js'
import { gallery, image, preview } from './preview.js'
import { sphere } from './sphere.js'
import { maps } from './shading.js'

/** Separate glazed tesserae with a narrow, luminous metal inlay. */
function mosaic(count: number, seed: number, glow: boolean) {
  return (u: number, v: number) => {
    const cell = cells(u, v, count, seed)
    const glaze = fbm(u, v, 12, seed + 7)
    const band = smooth(.012, .064, cell.boundary)
    const blue = tint([10, 31, 101], [44, 232, 211], cell.id * .78 + glaze * .48 - .14)
    const color = tint([250, 148, 36], blue, band)
    return { color, height: .16 + .52 * smooth(0, .16, cell.boundary) + .14 * glaze,
      roughness: .18 + .33 * glaze, metalness: 1 - band, emission: glow ? 1 - band : 0 }
  }
}

export default function materialDemo(context: DemoContext) {
  const count = context.slider('Cells', 3, 16, 7)
  const seed = context.slider('Seed', 1, 99, 14)
  const strength = context.slider('Relief', 0, 4, 1.4, .1)
  const glow = context.toggle('Glow', true)
  preview(context, [count, seed, strength, glow], () => {
    const data = maps(mosaic(count(), seed(), glow()), strength())
    context.stats({ Recipe: 'Mosaic', Maps: 4, Texels: data.color.length / 4 })
    return gallery([
      { label: 'Color', image: image(data.color) }, { label: 'Normal', image: image(data.normal) },
      { label: 'ORM', image: image(data.orm) }, { label: 'Emission', image: image(data.emissive) },
    ], sphere(data, .18, 464), 'sphere')
  })
}

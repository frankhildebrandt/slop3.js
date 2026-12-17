import { bakeMaterial } from 'slop3.js/materials'
import {
  bark, brick, brushedSteel, ceramic, copper, denim, granite, lava, leather, linen, marble, moss, oak, planks,
  sand, slate, snow, soil, terrazzo, water,
} from 'slop3.js/materials/presets'
import type { DemoContext } from '../context.js'
import { gallery, image, preview } from './preview.js'
import { sphere } from './sphere.js'
import { maps } from './shading.js'

const samples = {
  Sand: sand, Soil: soil, Moss: moss, Snow: snow, Granite: granite, Marble: marble, Slate: slate, Lava: lava,
  Brick: brick, Terrazzo: terrazzo, Ceramic: ceramic, Oak: oak, Bark: bark, Planks: planks, Linen: linen,
  Denim: denim, Leather: leather, 'Brushed steel': brushedSteel, Copper: copper, Water: water,
}

export default function presets(context: DemoContext) {
  const recipes = Object.entries(samples)
  const preset = context.slider('Preset', 1, recipes.length, 19)
  const seed = context.slider('Seed', 1, 99, 14)
  const repeat = context.slider('Repeats', 1, 4, 1)
  const lit = context.toggle('Studio light', true)
  const thumbnails = recipes.map(([, create]) =>
    image(bakeMaterial(create({ seed: 14 }), { width: 72, maps: ['color'] as const }).color))
  preview(context, [preset, seed, repeat, lit], () => {
    const [name, create] = recipes[preset() - 1]
    const sample = create({ seed: seed(), scale: repeat() })
    const hero = lit() ? sphere(maps(sample), .18, 464)
      : image(bakeMaterial(sample, { width: 384, maps: ['color'] as const }).color)
    context.stats({ Material: name, Preset: preset() + '/' + recipes.length })
    return gallery(thumbnails.map((image, i) => ({ image, accent: i === preset() - 1 ? '#235ce5' : undefined })),
      hero, lit() ? 'sphere' : 'tile')
  }, preset)
}

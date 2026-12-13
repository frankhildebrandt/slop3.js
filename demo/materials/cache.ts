import { bakeMaterial } from 'slop3.js/materials'
import { TextureCache } from 'slop3.js/materials/cache'
import { copper, denim, lava, marble } from 'slop3.js/materials/presets'
import type { DemoContext } from '../context.js'
import { gallery, image, preview } from './preview.js'

const sequence = [0, 1, 0, 2, 1, 3, 0, 3, 2, 1, 0, 3]
const recipes = [copper, marble, lava, denim]
const width = 128

/** Replay from a cold cache on every edit so changing the budget compares identical request histories. */
export default function cache(context: DemoContext) {
  const requests = context.slider('Requests', 4, sequence.length, 8)
  const slots = context.slider('Cache slots', 1, recipes.length, 2)
  const seed = context.slider('Seed', 1, 99, 14)
  preview(context, [requests, slots, seed], () => {
    const images = new TextureCache<{ color: Uint8ClampedArray<ArrayBuffer> }>(slots() * width * width * 4)
    let bakes = 0
    const tiles = sequence.slice(0, requests()).map((id, i) => {
      let hit = true
      const key = JSON.stringify(['swatch-v1', id, seed(), width, 'color'])
      const result = images.getOrCreate(key, () => {
        hit = false
        bakes++
        return bakeMaterial(recipes[id]({ seed: seed() }), { width, maps: ['color'] as const })
      })
      return { image: image(result.color), label: (i + 1) + (hit ? ' · Hit' : ' · Bake'), accent: hit ? '#07806d' : '#a24911' }
    })
    context.stats({ Hits: requests() - bakes, Bakes: bakes, 'KiB stored': images.bytes / 1024 })
    return gallery(tiles)
  })
}

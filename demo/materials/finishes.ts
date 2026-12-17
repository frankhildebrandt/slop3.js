import {
  clothFinish, hairFinish, leatherFinish, matteFinish, metalFinish, skinFinish, woodFinish,
} from 'slop3.js/materials/finishes'
import type { DemoContext } from '../context.js'
import { gallery, image, preview } from './preview.js'
import { sphere } from './sphere.js'
import { finishMaps } from './shading.js'

const samples = [
  ['Twill', clothFinish, [62, 131, 230]], ['Leather', leatherFinish, [187, 78, 32]],
  ['Timber', woodFinish, [221, 154, 71]], ['Metal', metalFinish, [135, 163, 193]],
  ['Hair', hairFinish, [142, 56, 36]], ['Skin', skinFinish, [237, 151, 118]], ['Matte', matteFinish, [67, 179, 166]],
] as const

/** Tilt the light across the tangent normal map without rebaking the source tile. */
function light(tile: ReturnType<typeof clothFinish>, dye: readonly number[], angle: number) {
  const { color, normal, normalScale, roughness } = tile
  const pixels = color.slice()
  const x = Math.cos(angle), y = Math.sin(angle)
  for (let i = 0; i < pixels.length; i += 4) {
    const slope = (x * (normal[i] - 128) + y * (normal[i + 1] - 128)) / 127
    const value = .94 + slope * normalScale * 3.5
    const shine = Math.max(value - .95, 0) ** 2 * (1 - roughness) * 410
    for (let k = 0; k < 3; k++) pixels[i + k] = dye[k] * color[i + k] / 255 * value + shine
  }
  return image(pixels)
}

export default function finishes(demo: DemoContext) {
  const index = demo.slider('Finish', 1, samples.length, 1)
  const angle = demo.slider('Light angle', 0, 360, 35)
  const normals = demo.toggle('Normals', false)
  const tiles = samples.map(([, make]) => make())
  preview(demo, [index, angle, normals], () => {
    const selected = index() - 1, tile = tiles[selected]
    const direction = angle() * Math.PI / 180
    const views = tiles.map((t, i) => ({
      image: normals() ? image(t.normal) : light(t, samples[i][2], direction),
      accent: selected === i ? '#2463ec' : undefined,
    }))
    demo.stats({ Finish: samples[selected][0], Density: tile.density, Roughness: tile.roughness })
    if (normals()) return gallery(views, views[selected].image)
    return gallery(views, sphere(finishMaps(tile, samples[selected][2]), 0, 464, 2.27 - direction), 'sphere')
  }, index)
}

import type { DataTexture } from 'three'
import { timber } from '../../examples/three-detail-textures.js'
import type { DemoContext } from '../context.js'
import { gallery, image, preview } from '../materials/preview.js'

/** Show the live texture views before upload, using the same UV repeat on both maps. */
function swatch(texture: DataTexture, tint: readonly number[]) {
  const bytes = new Uint8ClampedArray(texture.image.data!)
  for (let i = 0; i < bytes.length; i++) bytes[i] *= tint[i % 4]
  const source = image(bytes)
  const canvas = document.createElement('canvas')
  const size = Math.ceil(512 / texture.repeat.x)
  canvas.width = size * texture.repeat.x
  canvas.height = size * texture.repeat.y
  const ctx = canvas.getContext('2d')!
  for (let y = 0; y < texture.repeat.y; y++) {
    for (let x = 0; x < texture.repeat.x; x++) ctx.drawImage(source, x * size, y * size, size, size)
  }
  return canvas
}

export default function textures(demo: DemoContext) {
  const { material, dispose } = timber()
  demo.onDispose(dispose)
  const repeats = demo.slider('UV repeats', 1, 8, 3)
  const warmth = demo.slider('Warmth', 0, 100, 80)
  const map = material.map as DataTexture, normal = material.normalMap as DataTexture
  preview(demo, [repeats, warmth], () => {
    const t = warmth() / 100
    for (const texture of [map, normal]) texture.repeat.setScalar(repeats())
    demo.stats({ Repeat: map.repeat.x, Anisotropy: map.anisotropy, Mipmaps: map.generateMipmaps ? 'On' : 'Off' })
    return gallery([
      { image: swatch(map, [1, 1 - t * .47, 1 - t * .75, 1]), label: 'Wood × tint' },
      { image: swatch(normal, [1, 1, 1, 1]), label: 'Normal' },
    ])
  })
}

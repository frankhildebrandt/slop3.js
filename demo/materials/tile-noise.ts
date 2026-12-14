import { ripple, strata } from '../../examples/materials-tile-noise.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'

export default function noise(demo: DemoContext) {
  const seed = demo.slider('Seed', 1, 128, 18)
  const layers = demo.slider('Contour lines', 0, 22, 9)
  const tiles = demo.slider('Repeats', 1, 4, 2)
  const tile = document.createElement('canvas')
  tile.width = tile.height = 224
  const paint = tile.getContext('2d')!
  const image = paint.createImageData(224, 224)
  still(demo, [seed, layers, tiles], (ctx, value, lines, count) => {
    const pixels = strata(224, value)
    for (let i = 0; i < pixels.length; i++) {
      const height = pixels[i] / 255
      const t = Math.max(0, (height - .46) * 2)
      const depth = ripple((i % 224) / 224, Math.floor(i / 224) / 224)
      const ring = lines && (height * lines) % 1 < .09 ? 45 : 0
      image.data.set([
        8 + 270 * t + ring, 21 + 210 * height + ring, 56 + depth * 120 + ring, 255,
      ], i * 4)
    }
    paint.putImageData(image, 0, 0)
    ctx.save()
    const scale = 384 / (224 * count)
    ctx.scale(scale, scale)
    ctx.fillStyle = ctx.createPattern(tile, 'repeat')!
    ctx.fillRect(-960 / scale, -600 / scale, 1920 / scale, 1200 / scale)
    ctx.restore()
    demo.stats({ Tile: '224 × 224', Format: 'R8', Bytes: pixels.byteLength })
  })
}

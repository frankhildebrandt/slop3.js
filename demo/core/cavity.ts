import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { sunSeal } from './sun-seal.js'

export default function cavity(demo: DemoContext) {
  const passes = demo.slider('Smoothing passes', 0, 12, 2)
  const rays = demo.slider('Sun rays', 5, 22, 13)
  const gain = demo.slider('Contrast', .2, 2, 1.1, .05)
  const size = 173
  still(demo, [passes, rays, gain], (ctx, steps, count, contrast) => {
    const data = sunSeal(size, count, steps)
    const tile = document.createElement('canvas')
    tile.width = tile.height = size
    const g = tile.getContext('2d')!
    let hollows = 0, ridges = 0
    for (let i = 0; i < data.length; i += 4) {
      const c = (data[i + 2] - 128) * contrast, light = 1 - (data[i] + data[i + 1] - 256) / 440
      if (c > 0) hollows++
      if (c < 0) ridges++
      data[i] = (152 - c * 2.3) * light
      data[i + 1] = (174 - Math.abs(c) * .9) * light
      data[i + 2] = (205 + c * 1.6) * light
      data[i + 3] = 255
    }
    g.putImageData(new ImageData(data, size), 0, 0)
    ctx.translate(0, 17)
    ctx.scale(.91, .91)
    ctx.beginPath()
    ctx.arc(0, 0, 178, 0, Math.PI * 2)
    ctx.clip()
    ctx.drawImage(tile, -181, -181, 362, 362)
    demo.stats({ 'Blue hollows': hollows, 'Gold ridges': ridges, Passes: steps })
  })
}

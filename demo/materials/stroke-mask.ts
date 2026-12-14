import { reveal, seams } from '../../examples/materials-stroke-mask.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'

export default function mask(demo: DemoContext) {
  const progress = demo.slider('Progress', 0, 100, 63)
  const rotation = demo.slider('Rotation (°)', -180, 180, 12)
  const pixels = seams()
  still(demo, [progress, rotation], (ctx, value, angle) => {
    const stage = reveal(value / 100)
    const glaze = ctx.createRadialGradient(-62, -75, 0, 0, 0, 185)
    for (const [t, color] of [[0, '#fffde7'], [.69, '#c9d8cd'], [.79, '#759ca7'],
      [.93, '#cee8e6'], [1, '#fdf2ce']] as const) glaze.addColorStop(t, color)
    ctx.beginPath()
    ctx.arc(0, 0, 185, 0, Math.PI * 2)
    ctx.fillStyle = glaze
    ctx.fill()
    ctx.clip()
    for (const radius of [134, 141, 175, 181]) {
      ctx.beginPath()
      ctx.arc(0, 0, radius, 0, Math.PI * 2)
      ctx.strokeStyle = radius < 150 ? '#075776' : '#b07d27'
      ctx.lineWidth = 2.5
      ctx.stroke()
    }
    ctx.rotate(angle * Math.PI / 180)
    ctx.scale(6, 6)
    for (let i = 0; i < pixels.length; i += 4) {
      if (!pixels[i] || pixels[i] > stage) continue
      ctx.fillStyle = pixels[i + 1] ? '#ffcc54' : '#91602c'
      ctx.fillRect(i / 4 % 64 - 32, Math.floor(i / 256) - 32, 1.1, 1.1)
    }
    demo.stats({ Stage: stage, Size: '64 × 64', Format: 'RGBA8' })
  })
}

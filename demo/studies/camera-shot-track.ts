import { sunset } from '../../examples/camera-shot-track.js'
import type { DemoContext } from '../context.js'
import { marker, stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { paint, wash } from './paint.js'
import { plate } from './scales.js'
import { timeline } from './timeline.js'

/** Paint each source once. Zoom and dissolve complete frames so foreground shapes stay opaque. */
function postcard(night: boolean) {
  const card = document.createElement('canvas')
  card.width = 1440
  card.height = 810
  const ctx = card.getContext('2d')!
  ctx.scale(3, 3)
  ctx.fillStyle = night ? wash(ctx, 0, 210, '#152047', '#554280', '#cc6691')
    : wash(ctx, 0, 225, '#e95c48', '#ffc363', '#ffedb4')
  ctx.fillRect(0, 0, 480, 270)
  if (night) {
    for (let i = 0; i < 80; i++) marker(ctx, [i * 193 % 480, 96 + 90 * Math.sin(i * 83)], i % 3 ? .8 : 1.5, '#dff4ff')
    marker(ctx, [139, 81], 36, '#f4eac4')
    marker(ctx, [153, 69], 32, '#343065')
  } else marker(ctx, [350, 97], 49, '#fff3bd')
  for (let i = 0; i < 3; i++) {
    const color = (night ? ['#54336c', '#302b57', '#101632'] : ['#db5740', '#963647', '#412440'])[i]
    const ridge = Array.from({ length: 65 }, (_, j) => {
      const t = .14 * j + .77 * i + (night ? 3 : 0)
      return [7.5 * j, 153 + 35 * i + 27 * Math.sin(t) + 12 * Math.cos(2.21 * t)] as const
    })
    paint(ctx, [[0, 270], ...ridge, [480, 270]], color)
  }
  return card
}

export default function preview(demo: DemoContext) {
  const day = postcard(false), night = postcard(true)
  const fade = demo.slider('Dissolve (s)', 0, 2, 1, .05)
  const zoom = demo.slider('Magnification', 1, 3, 1.7, .05)
  let duration = fade(), factor = zoom(), scenes = sunset(duration, factor)
  timeline(demo, 6, 3.42, (ctx, time) => {
    if (duration !== fade() || factor !== zoom()) {
      duration = fade()
      factor = zoom()
      scenes = sunset(duration, factor)
    }
    const { current, previous, mix } = scenes.at(time)!
    plate(ctx, -248, -154, 496, 286, '#bbcfe7', 5)
    function draw({ image, x, y, size }: typeof current) {
      const card = image === 'day' ? day : night
      const { width, height } = card
      ctx.drawImage(card, x * width, y * height, size * width, size * height, -240, -146, 480, 270)
    }
    if (previous) draw(previous)
    ctx.globalAlpha = mix
    draw(current)
    ctx.globalAlpha = 1
    const x = time * 80 - 240
    stroke(ctx, [[-240, 151], [0, 151]], 6, gem[4])
    stroke(ctx, [[0, 151], [240, 151]], 6, gem[5])
    marker(ctx, [x, 151], 8, '#fffdeb')
    demo.stats({ Magnification: (1 / current.size).toFixed(2) + '×', Mix: Math.round(mix * 100) + '%' })
  })
}

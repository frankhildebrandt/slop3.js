import { hashAt } from 'slop3.js/terrain/noise'
import { reveal } from '../../examples/simulation-typewriter.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { label } from './blocks.js'
import { haze, oval, wash, type Pen } from './paint.js'
import { plate } from './scales.js'

function orbit(ctx: Pen) {
  const { a, e, f } = ctx.getTransform(), w = e / a, h = f / a
  ctx.fillStyle = wash(ctx, -h, 110, '#03081a', '#122451', '#404d83')
  ctx.fillRect(-w, -h, 2 * w, 2 * h)
  haze(ctx, [-124, -146], 218, '#9a609742')
  for (let i = 0; i < 407; i++) {
    const x = w * (hashAt(i, 0, 0, 28) * 2 - 1), y = hashAt(i, 1, 0, 9) * (h + 96) - h
    marker(ctx, [x, y], .57 + hashAt(i, 2, 0, 8), i % 3 ? '#bfddff9c' : '#ffedd9')
  }
  ctx.save()
  ctx.translate(0, -96)
  ctx.rotate(-.16)
  const rim = ctx.createRadialGradient(0, 1040, 820, 0, 1040, 1100)
  rim.addColorStop(0, '#06112a')
  rim.addColorStop(.52, '#0f3869')
  rim.addColorStop(.74, '#2da6d5')
  rim.addColorStop(.78, '#e1ffff')
  rim.addColorStop(.8, '#5fbefa92')
  rim.addColorStop(1, '#4b72ff00')
  oval(ctx, [0, 1040], 1100, 1100, rim)
  for (let i = 0; i < 264; i++) {
    const x = hashAt(i, 0, 0, 34) * 1030 - 515
    const y = 16 + hashAt(i, 2, 0, 51) * 117 + 15 * Math.sin(.042 * x + i % 3)
    const v = 1040 - Math.sqrt((1040 - y) ** 2 - x * x)
    oval(ctx, [x, v], 6 + hashAt(i, 1, 0, 39) * 58, 1 + i % 4, '#a3e6fb22')
  }
  haze(ctx, [-137, 8], 140, '#ffba6add')
  marker(ctx, [-137, 8], 14, '#fff7c0')
  ctx.restore()
}

export default function preview(demo: DemoContext) {
  const secondsInput = demo.slider('Elapsed (s)', 0, 5, 1.1, 0.05)
  const speedInput = demo.slider('Glyphs / s', 6, 32, 14)
  still(demo, [secondsInput, speedInput], (ctx, seconds, speed) => {
    fitDiagram(ctx)
    const text = reveal(seconds, speed)
    orbit(ctx)
    plate(ctx, -277, 10, 554, 136, '#83d5ff', 16)
    plate(ctx, -275, 12, 550, 132, '#05132bf0', 14)
    for (let i = 0; i < 3; i++) marker(ctx, [-247 + i * 18, 38], 5, i ? '#3b718a' : '#78eadf')
    stroke(ctx, [[-252, 58], [252, 58]], 2, '#4d7999')
    label(ctx, [0, 98], text + '▏', '#bcfff4', 26)
    demo.stats({ Characters: Array.from(text).length, Speed: speed })
  })
}

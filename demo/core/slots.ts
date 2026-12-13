import { LightSlots, litRank } from 'slop3.js/lighting/slots'
import type { DemoContext } from '../context.js'
import { drawing, path, type Point } from '../drawing.js'

const colors = ['#38caff', '#4682ff', '#8d62ff', '#ea5cff', '#ff6498', '#ff8a36', '#ffc635', '#96ee66', '#39edbb', '#49e2fc']
const lamps = colors.map((color, i) => {
  const angle = i * Math.PI * 2 / colors.length
  return { key: String(i), x: 272 * Math.cos(angle), y: 133 * Math.sin(angle), color }
})

function disc(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string | CanvasGradient) {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()
}

function illuminate(ctx: CanvasRenderingContext2D, { x, y, color }: typeof lamps[number], weight: number, probe: Point) {
  ctx.globalAlpha = weight
  const glow = ctx.createRadialGradient(x, y, 0, x, y, 140)
  glow.addColorStop(0, color)
  glow.addColorStop(.28, color + '80')
  glow.addColorStop(1, color + '00')
  disc(ctx, x, y, 140, glow)
  path(ctx, [probe, [x, y]])
  ctx.strokeStyle = color
  ctx.lineWidth = 2
  ctx.stroke()
  disc(ctx, x, y, 16, color)
  disc(ctx, x, y, 11, '#fff')
  ctx.globalAlpha = 1
}

export default function slots({ canvas, slider, toggle, frame, stats }: DemoContext) {
  const budget = slider('Active lights', 1, 5, 3)
  const speed = slider('Speed', 0, 2, 1, .25)
  const crossfade = toggle('Crossfade', true)
  const lights = new LightSlots<typeof lamps[number]>(6)
  let angle = 0, first = true

  frame(dt => {
    angle += dt * speed()
    const probe: Point = [177 * Math.cos(angle), 78 * Math.sin(angle)]
    const ranked = lamps.map(lamp => {
      const distance = (lamp.x - probe[0]) ** 2 + (lamp.y - probe[1]) ** 2
      return { lamp, rank: litRank(lights, lamp.key, distance) }
    })
    ranked.sort((a, b) => a.rank - b.rank)
    lights.assign(ranked.slice(0, budget()).map(item => item.lamp), budget() + 1, first || !crossfade())
    first = false
    lights.fade(dt)

    const ctx = drawing(canvas, 780, 435)
    ctx.save()
    ctx.resetTransform()
    ctx.fillStyle = '#0e1935'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.restore()
    ctx.beginPath()
    ctx.ellipse(0, 0, 177, 78, 0, 0, Math.PI * 2)
    ctx.setLineDash([5, 7])
    ctx.strokeStyle = '#7686ac'
    ctx.stroke()
    ctx.setLineDash([])
    for (const { x, y, color } of lamps) {
      disc(ctx, x, y, 16, color + '30')
      disc(ctx, x, y, 8, color)
    }
    let fading = 0
    for (let i = 0; i < lights.weights.length; i++) {
      const slot = lights.at(i)
      if (!slot) continue
      illuminate(ctx, slot.source, slot.weight, probe)
      if (slot.weight > 0 && slot.weight < 1) fading++
    }
    disc(ctx, ...probe, 21, '#ffffff33')
    disc(ctx, ...probe, 12, '#ffffff')
    disc(ctx, ...probe, 7, '#0e1935')
    stats({ Lights: lamps.length, Selected: budget(), Fading: fading })
  })
}

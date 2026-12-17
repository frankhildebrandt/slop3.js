import { LIGHT_FADE_SECONDS, LightSlots, litRank } from 'slop3.js/lighting/slots'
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
  let angle = .49, previousBudget = 0, previousFade = false

  frame(dt => {
    angle += dt * speed()
    const sampleFade = !dt && crossfade() && (!previousFade || previousBudget !== budget())
    if (sampleFade) lights.assign([], 0, true)
    previousFade = crossfade()
    previousBudget = budget()
    const probe: Point = [177 * Math.cos(angle), 78 * Math.sin(angle)]
    const ranked = lamps.map(lamp => {
      const distance = (lamp.x - probe[0]) ** 2 + (lamp.y - probe[1]) ** 2
      return { lamp, rank: litRank(lights, lamp.key, distance) }
    })
    ranked.sort((a, b) => a.rank - b.rank)
    lights.assign(ranked.slice(0, budget()).map(item => item.lamp), budget() + 1, !crossfade())
    lights.fade(sampleFade ? LIGHT_FADE_SECONDS * .56 : dt)

    const ctx = drawing(canvas, 658, 376)
    ctx.save()
    ctx.resetTransform()
    const backdrop = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 0,
      canvas.width / 2, canvas.height / 2, .54 * Math.max(canvas.width, canvas.height))
    backdrop.addColorStop(0, '#152443')
    backdrop.addColorStop(1, '#040616')
    ctx.fillStyle = backdrop
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.restore()
    for (const s of [1, .95, .53]) {
      ctx.beginPath()
      ctx.ellipse(0, 0, 272 * s, 133 * s, 0, 0, Math.PI * 2)
      ctx.strokeStyle = '#799dcc42'
      ctx.lineWidth = 1.5
      ctx.stroke()
    }
    ctx.beginPath()
    ctx.ellipse(0, 0, 177, 78, 0, 0, Math.PI * 2)
    ctx.setLineDash([5, 7])
    ctx.strokeStyle = '#7686ac'
    ctx.stroke()
    ctx.setLineDash([])
    for (const { x, y, color } of lamps) {
      disc(ctx, x, y, 23, color + '40')
      disc(ctx, x, y, 21, '#060c22')
      disc(ctx, x, y, 16, color + '30')
      disc(ctx, x, y, 8, color)
    }
    let fading = 0
    for (let i = 0; i < lights.weights.length; i++) {
      const slot = lights.at(i)
      if (!slot) continue
      illuminate(ctx, slot.source, lights.weights[i], probe)
      if (slot.weight > 0 && slot.weight < 1) fading++
    }
    for (let i = 1; i < 44; i++) {
      const t = angle - i * .013 * speed()
      ctx.globalAlpha = (1 - i / 44) ** 2 * .46
      disc(ctx, 177 * Math.cos(t), 78 * Math.sin(t), 9 - i * .18, '#7ceaff')
    }
    ctx.globalAlpha = 1
    const [x, y] = probe
    const lens = ctx.createRadialGradient(x - 6, y - 10, 0, x, y, 21)
    lens.addColorStop(0, '#ffffff')
    lens.addColorStop(.31, '#8adfff')
    lens.addColorStop(.67, '#112557')
    lens.addColorStop(.91, '#65becf')
    lens.addColorStop(1, '#c6ffff')
    disc(ctx, x, y, 24, '#081125')
    disc(ctx, x, y, 21, lens)
    stats({ Lights: lamps.length, Selected: budget(), Fading: fading })
  })
}

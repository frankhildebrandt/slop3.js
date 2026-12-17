import { movingWind } from '../../examples/animation-wind-frame.js'
import type { DemoContext } from '../context.js'
import { drawing, path } from '../drawing.js'

export default function windDemo({ canvas, frame, slider, stats }: DemoContext) {
  const heading = slider('Heading (°)', -180, 180, -28)
  const swing = slider('Swing (°)', 0, 120, 48)
  let wind = movingWind()
  let time = 0
  frame(dt => {
    time += dt
    const angle = (heading() + Math.sin(time * 1.3) * swing()) * Math.PI / 180
    if (!dt) wind = movingWind()
    const { direction, windOffset } = wind(angle, time, [5, 3])
    const turn = Math.atan2(direction[1], direction[0])
    const ctx = drawing(canvas, 640, 420)
    const gradient = ctx.createLinearGradient(0, -240, 0, 240)
    gradient.addColorStop(0, '#071c3a')
    gradient.addColorStop(1, '#114967')
    ctx.fillStyle = gradient
    ctx.fillRect(-1200, -700, 2400, 1400)
    ctx.save()
    ctx.rotate(turn)
    ctx.lineCap = 'round'
    const phase = windOffset[0] + 5 * direction[0] + 3 * direction[1] - time * 2.8
    for (let i = -12; i <= 12; i++) {
      const x = i * 52 - phase % 4 * 13
      ctx.beginPath()
      for (let y = -530; y <= 530; y += 5) ctx.lineTo(x + 4 * Math.sin(y * .033 + i), y)
      ctx.lineWidth = 2.5
      ctx.strokeStyle = '#6bffee44'
      ctx.stroke()
      ctx.lineWidth = 10
      ctx.strokeStyle = '#21e7ea12'
      ctx.stroke()
    }
    ctx.restore()
    const axis = heading() * Math.PI / 180, sweep = swing() * Math.PI / 180
    ctx.beginPath()
    ctx.arc(0, 0, 177, axis - sweep, axis + sweep)
    ctx.lineWidth = 6
    ctx.strokeStyle = '#ffbd71'
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(0, 0, 173, axis - sweep, axis + sweep)
    ctx.lineTo(0, 0)
    ctx.fillStyle = '#ffbd7126'
    ctx.fill()
    for (let i = 0; i < 72; i++) {
      ctx.rotate(Math.PI / 36)
      path(ctx, [[0, -163], [0, i % 9 ? -156 : -141]])
      ctx.lineWidth = i % 9 ? 1 : 3
      ctx.strokeStyle = '#bce9ff'
      ctx.stroke()
    }
    ctx.rotate(angle)
    ctx.fillStyle = '#ffa344'
    path(ctx, [[137, 0], [173, -9], [173, 9]])
    ctx.fill()
    ctx.rotate(turn - angle)
    for (const color of ['#b5fff4', '#46b2c8']) {
      ctx.fillStyle = color
      path(ctx, [[130, 0], [0, 20], [0, -20]])
      ctx.fill()
      ctx.rotate(Math.PI)
    }
    ctx.fillStyle = '#093355'
    ctx.beginPath()
    ctx.arc(0, 0, 10, 0, 2 * Math.PI)
    ctx.fill()
    stats({ Target: Math.round(angle * 180 / Math.PI) + '°', Wind: Math.round(turn * 180 / Math.PI) + '°' })
  })
}

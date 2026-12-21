import { cameraStop } from '../../examples/geometry-iris.js'
import type { DemoContext } from '../context.js'
import { ring } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { drawing, type Point } from '../drawing.js'
import { studio } from '../studio.js'
import { haze, oval, paint, wash, type Pen } from './paint.js'

const radius = 145, tau = Math.PI * 2

function housing(ctx: Pen) {
  marker(ctx, [0, 5], 185, '#040a17')
  oval(ctx, [0, 0], 184, 184, wash(ctx, -184, 184, '#a4bed3', '#253a55', '#839bb8'))
  marker(ctx, [0, 0], 180, '#101e38')
  for (let i = 0; i < 72; i++) {
    stroke(ctx, [[0, -173], [0, i % 6 ? -169 : -161]], i % 6 ? 1.5 : 3, i ? '#92b7d4' : '#fdb56a')
    ctx.rotate(tau / 72)
  }
  ring(ctx, [0, 0], 155, '#395777', 5)
  marker(ctx, [0, 0], radius + 1, '#071024')
}

/** Light behind the diaphragm makes the change in open area easy to see. */
function sunrise(ctx: Pen) {
  ctx.save()
  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, tau)
  ctx.clip()
  ctx.fillStyle = wash(ctx, -145, 145, '#214368', '#b0639e', '#ffbc71', '#886dab', '#1d345d')
  ctx.fillRect(-145, -145, 290, 290)
  haze(ctx, [0, -14], 102, '#ffc24ed0')
  marker(ctx, [0, -14], 39, '#fff0bd')
  paint(ctx, [[-150, 6], [-96, -37], [-41, 5], [2, 17], [52, -13], [83, -5],
    [129, -31], [150, -10], [150, 25], [-150, 25]], '#62456e')
  for (let i = 0; i < 17; i++) {
    const x = 33 - i, y = 28 + i * 6
    stroke(ctx, [[-x + 8 * Math.cos(i), y], [x + 12 * Math.sin(i), y]], 2, '#ffd696')
  }
  ctx.restore()
}

/** Fill each blade as one path to avoid hairlines between triangles of the same swatch. */
function diaphragm(ctx: Pen, count: number, light: number) {
  const { points, triangles } = cameraStop(light, count)
  const paths = Array.from({ length: count }, () => new Path2D())
  const xy = (i: number): Point => [radius * points[3 * i], -radius * points[3 * i + 1]]
  for (let i = 0; i < triangles.length; i += 4) {
    const path = paths[triangles[i + 3]]
    path.moveTo(...xy(triangles[i]))
    path.lineTo(...xy(triangles[i + 1]))
    path.lineTo(...xy(triangles[i + 2]))
    path.closePath()
  }
  for (const [i, path] of paths.entries()) {
    const t = i * tau / count
    const x = Math.cos(t), y = -Math.sin(t)
    const metal = ctx.createLinearGradient(0, 0, y * radius, -x * radius)
    metal.addColorStop(0, '#253968')
    metal.addColorStop(.52, '#497daa')
    metal.addColorStop(1, '#7ebfc9')
    ctx.fillStyle = metal
    ctx.fill(path)
    marker(ctx, [x * 154, y * 154], 4, '#09192e')
    marker(ctx, [x * 154, y * 154], 2.3, '#90c6dd')
  }
  ring(ctx, [0, 0], radius + 1, '#071024', 3)
}

export default function preview(demo: DemoContext) {
  const transmission = demo.slider('Transmission (%)', 0, 100, 31)
  const blades = demo.slider('Blades', 3, 24, 9)
  const cycle = demo.toggle('Cycle aperture', true)
  demo.frame((_, seconds) => {
    const ctx = drawing(demo.canvas, 640, 420)
    studio(ctx)
    const base = transmission() / 100
    const light = base + (cycle() ? .92 * Math.min(base, 1 - base) * Math.sin(seconds * tau / 6) : 0)
    housing(ctx)
    sunrise(ctx)
    diaphragm(ctx, blades(), light)
    demo.stats({ Blades: blades(), Radius: Math.sqrt(light).toFixed(2), Area: Math.round(light * 100) + '%' })
  })
}

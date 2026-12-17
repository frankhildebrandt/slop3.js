import { PerspectiveCamera, Plane, Vector3 } from 'three'
import { PlanarReflection } from 'slop3.js/three/planar-reflection'
import type { DemoContext } from '../context.js'
import { hashAt } from 'slop3.js/terrain/noise'
import { haze, oval, wash } from '../studies/paint.js'
import { studio } from '../studio.js'
import { drawing, path, type Point } from '../drawing.js'

const tau = Math.PI * 2
const crystals = [
  [-5, 1, 1, 2.4, 188], [-3.1, -1.5, 1.3, 4.5, 217], [-1, 1, .9, 3.1, 176],
  [.2, -1.7, 1.7, 6.1, 232], [2, 1, 1.3, 4, 25], [4.3, -.9, 1.4, 3.2, 204], [5.5, 1, .7, 1.6, 174],
]

function facets([x, z, radius, height, hue]: number[]) {
  const ring = Array.from({ length: 6 }, (_, i) => new Vector3(
    x + radius * Math.cos(tau * i / 6), 0, z + radius * Math.sin(tau * i / 6)))
  const shoulder = ring.map(v => v.clone().setY(height * .66))
  const peak = new Vector3(x + radius * .18, height, z)
  return ring.flatMap((v, i) => {
    const j = (i + 1) % ring.length
    const light = 37 + 22 * Math.sin(tau * i / 6 + .4)
    return [
      { points: [v, ring[j], shoulder[j], shoulder[i]], color: `hsl(${hue} 81% ${light}%)` },
      { points: [shoulder[i], shoulder[j], peak], color: `hsl(${hue} 87% ${light + 15}%)` },
    ]
  })
}

const faces = crystals.flatMap(facets).map(face => ({
  ...face, center: face.points.reduce((sum, v) => sum.add(v), new Vector3()).divideScalar(face.points.length),
}))

/** Project the same facets from both cameras. Reverse the mirror's horizontal axis to align the waterline. */
export default function mirrorView({ canvas, slider, toggle, frame, stats }: DemoContext) {
  const angle = slider('Camera angle', -55, 55, 18)
  const height = slider('Eye height', 3, 11, 6, .25)
  const enabled = toggle('Show reflection', true)
  const camera = new PerspectiveCamera(40, 760 / 440, .1, 120)
  const reflection = new PlanarReflection(new Plane(new Vector3(0, 1, 0), 0))
  let previous = ''
  frame(() => {
    const state = [angle(), height(), enabled(), canvas.width, canvas.height].join()
    if (state === previous) return
    previous = state
    const ctx = drawing(canvas, 760, 440)
    studio(ctx)
    haze(ctx, [0, -30], 307, '#7035c18a')
    for (let i = 0; i < 245; i++) {
      const x = hashAt(i, 2, 0, 5) * 1120 - 560, y = hashAt(i, 1, 0, 727) * 742 - 395
      oval(ctx, [x, y], i % 4 * .42 + .4, i % 4 * .42 + .4, '#a3eaff9f')
    }
    const yaw = angle() * tau / 360
    camera.position.set(19 * Math.sin(yaw), height(), 19 * Math.cos(yaw))
    camera.lookAt(0, .55, 0)
    const mirror = reflection.update(camera)
    const visible = reflection.clipWebGPU()
    const project = (view: PerspectiveCamera) => (v: Vector3): Point => {
      const { x, y } = v.clone().project(view)
      return [x * (view === mirror ? -380 : 380), -220 * y]
    }
    const paint = (view: PerspectiveCamera) => {
      const distance = (v: Vector3) => view.position.distanceToSquared(v)
      for (const { points, color } of [...faces].sort((a, b) => distance(b.center) - distance(a.center))) {
        const pixels = points.map(project(view))
        const ys = pixels.map(p => p[1])
        const lo = Math.min(...ys), hi = Math.max(...ys)
        path(ctx, pixels)
        ctx.closePath()
        ctx.fillStyle = wash(ctx, lo, hi, color, color, '#0f2753')
        if (points.length === 3) ctx.fillStyle = wash(ctx, lo, hi, '#dcfcff', color)
        ctx.fill()
        ctx.lineWidth = 1.15
        ctx.strokeStyle = '#ddf7ff81'
        ctx.stroke()
      }
    }
    const main = project(camera)
    for (const [x, z, r] of crystals) haze(ctx, main(new Vector3(x, r * 2, z)), r * 76, '#72b7ff66')
    ctx.save()
    const lake = Array.from({ length: 96 }, (_, i) => new Vector3(9 * Math.cos(tau * i / 96), 0, 9 * Math.sin(tau * i / 96)))
    path(ctx, lake.map(project(camera)))
    ctx.closePath()
    ctx.lineWidth = 3
    ctx.strokeStyle = '#60d8f8a6'
    ctx.stroke()
    ctx.clip()
    const water = wash(ctx, -92, 192, '#336392', '#102957', '#060f2d')
    ctx.fillStyle = water
    ctx.fillRect(-560, -370, 1120, 740)
    if (enabled() && visible) {
      ctx.globalAlpha = .56
      paint(mirror)
      ctx.globalAlpha = 1
    }
    for (let i = 0; i < 260; i++) {
      const x = hashAt(i, 2, 0, 5) * 18 - 9, z = hashAt(i, 1, 0, 6) * 18 - 9
      oval(ctx, main(new Vector3(x, 0, z)), i % 25 + 2, 1, '#a7f4ff35')
    }
    ctx.restore()
    paint(camera)
    for (const [x, z, r, h] of crystals) haze(ctx, main(new Vector3(x + r * .18, h, z)), 24, '#c7ffff92')
    stats({ 'Camera Y': height(), 'Mirror Y': mirror.position.y, 'Mirror passes': Number(enabled() && visible) })
  }, 'on-demand')
}

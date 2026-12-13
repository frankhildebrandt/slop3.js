import { PerspectiveCamera, Plane, Vector3 } from 'three'
import { PlanarReflection } from 'slop3.js/three/planar-reflection'
import type { DemoContext } from '../context.js'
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
    const light = 46 + 13 * Math.sin(tau * i / 6)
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
        path(ctx, points.map(project(view)))
        ctx.fillStyle = color
        ctx.fill()
      }
    }
    ctx.save()
    const lake = Array.from({ length: 96 }, (_, i) => new Vector3(9 * Math.cos(tau * i / 96), 0, 9 * Math.sin(tau * i / 96)))
    path(ctx, lake.map(project(camera)))
    ctx.clip()
    const water = ctx.createLinearGradient(0, -95, 0, 210)
    water.addColorStop(0, '#a4def8')
    water.addColorStop(1, '#e5f4ff')
    ctx.fillStyle = water
    ctx.fillRect(-380, -220, 760, 440)
    if (enabled() && visible) {
      paint(mirror)
      ctx.fillStyle = water
      ctx.globalAlpha = .56
      ctx.fillRect(-380, -220, 760, 440)
    }
    ctx.restore()
    paint(camera)
    stats({ 'Camera Y': height(), 'Mirror Y': mirror.position.y, 'Mirror passes': Number(enabled() && visible) })
  })
}

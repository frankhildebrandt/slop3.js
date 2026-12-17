import type { DemoContext } from '../context.js'
import { dragCanvas } from '../drag.js'
import { paint, terrain } from './mesh.js'

/** Place faint, stepped clouds behind the island. */
function sky(ctx: CanvasRenderingContext2D) {
  const { width, height } = ctx.canvas
  ctx.reset()
  const unit = Math.min(width / 80, height / 38)
  for (const [x, y, size] of [[.14, .32, 1], [.82, .2, .83], [.92, .56, .56], [.26, .75, .47], [.05, .62, .36]]) {
    ctx.save()
    ctx.translate(x * width, y * height)
    ctx.scale(unit * size, unit * size)
    ctx.globalAlpha = .68
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.rect(-5, -.4, 10, 1.5)
    ctx.rect(-3.7, -1.3, 6.6, 1.5)
    ctx.rect(-1.9, -2.3, 3.3, 1.5)
    ctx.fill()
    ctx.fillStyle = '#eff8ff'
    ctx.fillRect(-4, 1.1, 8, .6)
    ctx.restore()
  }
}

function orbit(canvas: HTMLCanvasElement, signal: AbortSignal, request: () => void) {
  const initial = { yaw: .62, pitch: .47, zoom: 1 }
  const view = { ...initial }
  dragCanvas(canvas, signal, (dx, dy) => {
    view.yaw -= dx * .009
    view.pitch = Math.max(.06, Math.min(1.5, view.pitch + dy * .007))
  })
  canvas.addEventListener('wheel', event => {
    if (!canvas.closest('.expanded')) return
    event.preventDefault()
    view.zoom = Math.max(.5, Math.min(3, view.zoom * Math.exp(-event.deltaY * .001)))
    request()
  }, { signal })
  canvas.addEventListener('resetcamera', () => Object.assign(view, initial), { signal })
  return view
}

export default function surfaces({ canvas, signal, stats, slider, toggle, frame, request }: DemoContext) {
  const ctx = canvas.getContext('2d')!
  const trees = slider('Trees', 0, 14, 9)
  const water = slider('Water level', -2, 3, 0)
  const cull = toggle('Cull hidden faces', true)
  const wire = toggle('Wireframe', false)
  const camera = orbit(canvas, signal, request)
  let model: ReturnType<typeof terrain>
  let geometry = '', previous = ''
  frame(() => {
    const scene = [trees(), water(), cull()].join()
    const { yaw, pitch, zoom } = camera
    const state = [scene, wire(), yaw, pitch, zoom, canvas.width, canvas.height].join()
    if (state === previous) return
    previous = state
    if (geometry !== scene) {
      geometry = scene
      model = terrain(trees(), water(), cull())
      const { indices } = model.mesh
      stats({ Voxels: model.count, Faces: indices.length / 6, Triangles: indices.length / 3 })
    }
    sky(ctx)
    paint(ctx, model, yaw, pitch, zoom, wire())
  }, 'on-demand')
}

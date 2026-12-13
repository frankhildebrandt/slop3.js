import type { DemoContext } from '../context.js'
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

function orbit(canvas: HTMLCanvasElement) {
  const initial = { yaw: .62, pitch: .47, zoom: 1 }
  const view = { ...initial }
  let x = 0, y = 0
  canvas.onpointerdown = event => {
    canvas.setPointerCapture(event.pointerId)
    x = event.clientX
    y = event.clientY
  }
  canvas.onpointermove = event => {
    if (!canvas.hasPointerCapture(event.pointerId)) return
    view.yaw -= (event.clientX - x) * .009
    view.pitch = Math.max(.06, Math.min(1.5, view.pitch + (event.clientY - y) * .007))
    x = event.clientX
    y = event.clientY
  }
  canvas.onwheel = event => {
    if (canvas.closest('[data-live-demo]') && !canvas.closest('.expanded')) return
    event.preventDefault()
    view.zoom = Math.max(.5, Math.min(3, view.zoom * Math.exp(-event.deltaY * .001)))
  }
  canvas.addEventListener('resetcamera', () => Object.assign(view, initial))
  return view
}

export default function surfaces({ canvas, stats, slider, toggle, frame }: DemoContext) {
  const ctx = canvas.getContext('2d')!
  const trees = slider('Trees', 0, 14, 9)
  const water = slider('Water level', -2, 3, 0)
  const cull = toggle('Cull hidden faces', true)
  const wire = toggle('Wireframe', false)
  const camera = orbit(canvas)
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
  })
}

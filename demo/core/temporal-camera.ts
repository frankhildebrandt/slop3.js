import { Matrix4, PerspectiveCamera, Vector3 } from 'three'
import { CameraHistory, jitterProjection } from 'slop3.js/three/temporal-camera'
import type { DemoContext } from '../context.js'
import { drawing, path, type Point } from '../drawing.js'

function grid(ctx: CanvasRenderingContext2D, x: number, title: string, divisions: number) {
  ctx.fillStyle = '#334967'
  ctx.font = '600 16px system-ui'
  ctx.textAlign = 'center'
  ctx.fillText(title, x, -170)
  ctx.fillStyle = '#eef4ff'
  ctx.fillRect(x - 144, -144, 288, 288)
  ctx.strokeStyle = '#c2d1e5'
  ctx.lineWidth = 1
  for (let i = 0; i <= divisions; i++) {
    const d = i * 288 / divisions - 144
    path(ctx, [[x + d, -144], [x + d, 144]])
    ctx.stroke()
    path(ctx, [[x - 144, d], [x + 144, d]])
    ctx.stroke()
  }
}

/** Compare the projected outline with a previous view in a small, magnified pixel grid. */
export default function temporal({ canvas, slider, toggle, stats, frame }: DemoContext) {
  const sample = slider('Sample', 1, 8, 3)
  const offset = slider('Pan in pixels', -4, 4, 2, .25)
  const correct = toggle('Reproject', false)
  const camera = new PerspectiveCamera(90, 1, .1, 100)
  const history = new CameraHistory()
  const transform = new Matrix4()
  const origin = new Vector3(0, 0, -12)
  const outline = [[0, 6], [5, -4], [0, -2], [-5, -4]].map(([x, y]) => new Vector3(x, y, -12))
  const pixelScale = 24 / 2
  const magnification = 288 * pixelScale
  const screen = ({ x, y }: Vector3): Point => [184 + x * 144, -y * 144]
  let previous = ''
  frame(() => {
    const state = [canvas.width, canvas.height, sample(), offset(), correct()].join()
    if (state === previous) return
    previous = state
    const ctx = drawing(canvas, 750, 420)
    grid(ctx, -184, 'One pixel · 8 samples', 4)
    grid(ctx, 184, 'Previous view · 24 × 24 pixels', 24)
    camera.position.x = 0
    camera.updateMatrixWorld()
    camera.updateProjectionMatrix()
    history.reset()
    history.update(camera)
    path(ctx, outline.map(v => screen(v.clone().project(camera))))
    ctx.closePath()
    ctx.fillStyle = '#ffae61'
    ctx.fill()
    for (let i = 0; i < 8; i++) {
      camera.updateProjectionMatrix()
      jitterProjection(camera, 24, 24, i)
      const point = origin.clone().project(camera)
      ctx.beginPath()
      ctx.arc(-184 + point.x * magnification, -point.y * magnification, i + 1 === sample() ? 12 : 6, 0, Math.PI * 2)
      ctx.fillStyle = i + 1 === sample() ? '#2463eb' : '#91a7c8'
      ctx.fill()
    }
    camera.position.x = offset()
    camera.updateMatrixWorld()
    camera.updateProjectionMatrix()
    jitterProjection(camera, 24, 24, sample() - 1)
    history.update(camera, transform)
    const project = (p: Vector3) => {
      const clip = p.clone().project(camera)
      return correct() ? clip.applyMatrix4(transform) : clip
    }
    path(ctx, outline.map(v => screen(project(v))))
    ctx.closePath()
    ctx.fillStyle = '#2463ebb0'
    ctx.fill()
    ctx.lineWidth = 3
    ctx.strokeStyle = '#184aa6'
    ctx.stroke()
    const center = project(origin)
    stats({ Sample: sample(), 'Pan (px)': offset(), 'Drift (px)': Math.hypot(center.x, center.y) * pixelScale })
  })
}

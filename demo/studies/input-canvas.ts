import { dragCamera } from '../../examples/input-canvas.js'
import { fitDiagram } from '../core/light-drawing.js'
import type { DemoContext } from '../context.js'
import { dragCanvas } from '../drag.js'
import { still } from '../still.js'
import { reticle } from './scope.js'

export default function preview(demo: DemoContext) {
  const { canvas, signal } = demo
  const camera = dragCamera(canvas, 1)
  const start = demo.slider('Initial X', -180, 180, 64)
  const sensitivity = demo.slider('Sensitivity', .2, 2, 1, .05)
  canvas.tabIndex = 0
  canvas.addEventListener('pointerdown', camera.activate, { signal })
  canvas.addEventListener('blur', camera.pause, { signal })
  dragCanvas(canvas, signal, (dx, dy) => {
    camera.pose.x += dx
    camera.pose.y += dy
  }, event => event.pointerType === 'touch')
  canvas.addEventListener('keydown', demo.request, { signal })
  document.addEventListener('mousemove', event => { if (event.buttons & 1) demo.request() }, { signal })
  demo.onDispose(camera.dispose)
  still(demo, [sensitivity, start, () => camera.pose.x, () => camera.pose.y], (ctx, speed, origin, dx, dy) => {
    fitDiagram(ctx)
    const x = Math.max(-224, Math.min(224, origin + dx * speed))
    const y = Math.max(-121, Math.min(121, dy * speed))
    reticle(ctx, [x, y], 11 + speed * 9, 'Drag to move · Home to reset')
    demo.stats({ X: x.toFixed(0), Y: y.toFixed(0) })
  })
}

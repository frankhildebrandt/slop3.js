import { dragCamera } from '../../examples/input-canvas.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { gem, label } from './blocks.js'
import { grid, plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const { canvas, signal } = demo
  const camera = dragCamera(canvas, 1)
  const start = demo.slider('Initial X', -180, 180, 64)
  const sensitivity = demo.slider('Sensitivity', .2, 2, 1, .05)
  canvas.tabIndex = 0
  canvas.style.cursor = 'grab'
  canvas.addEventListener('pointerdown', camera.activate, { signal })
  canvas.addEventListener('blur', camera.pause, { signal })
  canvas.addEventListener('keydown', demo.request, { signal })
  document.addEventListener('mousemove', event => { if (event.buttons & 1) demo.request() }, { signal })
  demo.onDispose(camera.dispose)
  still(demo, [sensitivity, start, () => camera.pose.x, () => camera.pose.y], (ctx, speed, origin, dx, dy) => {
    fitDiagram(ctx)
    const x = Math.max(-224, Math.min(224, origin + dx * speed))
    const y = Math.max(-121, Math.min(121, dy * speed))
    grid(ctx)
    plate(ctx, x - 21, y - 16, 42, 32, gem[2])
    glow(ctx, [x, y], 32, gem[1])
    label(ctx, [0, 164], 'Drag to move · Home to reset')
    demo.stats({ X: x.toFixed(0), Y: y.toFixed(0) })
  })
}

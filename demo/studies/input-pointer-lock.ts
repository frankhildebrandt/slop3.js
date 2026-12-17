import { pointerMode } from '../../examples/input-pointer-lock.js'
import type { DemoContext } from '../context.js'
import { fitDiagram, glow, ring } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { still } from '../still.js'
import { gem, label } from './blocks.js'

export default function preview(demo: DemoContext) {
  const { canvas, signal } = demo
  const gain = demo.slider('Pointer gain', .25, 2, .75, .05)
  let dx = 56, dy = -23, version = 0, mode = 'ready'
  const lock = pointerMode(canvas, next => {
    mode = next
    version++
    demo.request()
  })
  const start = document.createElement('button')
  start.textContent = lock.supported ? 'Lock pointer' : 'Drag on canvas'
  start.disabled = !lock.supported
  start.addEventListener('click', lock.request, { signal })
  demo.controls.append(start)
  canvas.style.cursor = 'crosshair'
  document.addEventListener('mousemove', event => {
    if (mode !== 'locked' && !(event.target === canvas && event.buttons === 1)) return
    dx = Math.max(-120, Math.min(120, dx + event.movementX))
    dy = Math.max(-64, Math.min(64, dy + event.movementY))
    demo.request()
  }, { signal })
  demo.onDispose(lock.dispose)
  still(demo, [gain, () => dx, () => dy, () => version], (ctx, scale, x, y) => {
    fitDiagram(ctx)
    for (let i = 1; i < 5; i++) ring(ctx, [0, 0], i * 31, gem[0], 3)
    const u = x * scale, v = y * scale
    stroke(ctx, [[u - 20, v], [u + 20, v]], 2, gem[1])
    stroke(ctx, [[u, v - 20], [u, v + 20]], 2, gem[1])
    glow(ctx, [u, v], 18, gem[1])
    label(ctx, [0, 157], mode === 'locked' ? 'Escape to release' : 'Drag or request pointer lock')
    demo.stats({ Mode: lock.supported ? mode : 'drag' })
  })
}

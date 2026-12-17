import { pointerMode } from '../../examples/input-pointer-lock.js'
import type { DemoContext } from '../context.js'
import { fitDiagram } from '../core/light-drawing.js'
import { dragCanvas } from '../drag.js'
import { still } from '../still.js'
import { reticle } from './scope.js'

export default function preview(demo: DemoContext) {
  const { canvas, signal } = demo
  const gain = demo.slider('Pointer gain', .25, 2, .75, .05)
  let dx = 56, dy = -23, version = 0, mode = 'ready'
  const lock = pointerMode(canvas, next => {
    mode = next
    version++
    demo.request()
  })
  if (lock.supported) {
    const start = document.createElement('button')
    start.textContent = 'Lock pointer'
    start.addEventListener('click', lock.request, { signal })
    demo.controls.append(start)
  }
  function move(x: number, y: number) {
    dx = Math.max(-120, Math.min(120, dx + x))
    dy = Math.max(-64, Math.min(64, dy + y))
    demo.request()
  }
  dragCanvas(canvas, signal, move, () => mode !== 'locked')
  document.addEventListener('mousemove', event => {
    if (mode === 'locked') move(event.movementX, event.movementY)
  }, { signal })
  demo.onDispose(lock.dispose)
  still(demo, [gain, () => dx, () => dy, () => version], (ctx, scale, x, y) => {
    fitDiagram(ctx)
    const help = lock.supported ? 'Drag or lock the pointer' : 'Drag to aim'
    reticle(ctx, [x * scale, y * scale], 23, mode === 'locked' ? 'Escape to release' : help)
    demo.stats({ Mode: lock.supported ? mode : 'drag' })
  })
}

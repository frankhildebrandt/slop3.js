import { RendererSwitch } from 'slop3.js/render/backend'
import type { DemoContext } from '../context.js'
import { drawing, path } from '../drawing.js'

/** Exercise the real switch with simulated devices, so the failure path works on any machine. */
export default function route({ canvas, frame, stats, toggle, onDispose, request }: DemoContext) {
  const force = toggle('Force WebGL 2', false)
  const adapter = toggle('WebGPU available', true)
  const loss = toggle('Lose device', false)
  const renderer = new RendererSwitch({
    webgpu(_signal, fallback) {
      if (!adapter()) throw new Error('Adapter unavailable')
      if (loss()) return fallback()
    },
    webgl2() {},
  })
  onDispose(() => renderer.dispose())
  let last = '', phase = 0
  frame(dt => {
    const mode = force() ? 'fallback' : 'performance'
    const state = [mode, adapter(), loss()].join()
    if (last !== state) {
      last = state
      renderer.select(mode).then(request)
    }
    phase += dt
    const ctx = drawing(canvas, 680, 400)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '600 21px system-ui'
    for (const [api, label, y] of [['webgpu', 'WebGPU', -95], ['webgl2', 'WebGL 2', 95]] as const) {
      const active = renderer.active === api
      ctx.strokeStyle = active ? '#2551ff' : '#cbd6ed'
      ctx.lineWidth = active ? 5 : 2
      ctx.setLineDash(active ? [14, 6] : [])
      ctx.lineDashOffset = -phase * 38
      path(ctx, [[-210, 0], [-120, y], [120, y], [210, 0]])
      ctx.stroke()
      ctx.fillStyle = active ? '#2551ff' : '#eef3fc'
      ctx.beginPath()
      ctx.roundRect(-85, y - 33, 170, 66, 15)
      ctx.fill()
      ctx.fillStyle = active ? '#fff' : '#445474'
      ctx.fillText(label, 0, y)
    }
    ctx.fillStyle = '#152552'
    ctx.fillText('Scene', -260, 0)
    ctx.fillText('Screen', 268, 0)
    stats({ Mode: mode, Route: renderer.active ?? 'Starting' })
  })
}

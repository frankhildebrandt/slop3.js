import type { DemoContext } from '../../context.js'
import { download } from '../../shader-download.js'
import { gpu } from '../device.js'
import { landscape, type Frame } from './render.js'
import { initial, scenes } from './scenes.js'

async function open(demo: DemoContext, name: string) {
  if (demo.backend === 'webgl2') {
    const { loadGlLandscape } = await import('../../gl/landscape.js')
    const mount = await loadGlLandscape(name)
    return mount(demo.canvas, demo.signal)
  }
  const { context, device } = await gpu(demo)
  return landscape(device, context, name, demo.signal)
}

/** Put the selected module's control first, keeping the same shader and units as the landing page. */
export function effect(name: string, module: string) {
  const scene = scenes[name]
  const index = scene.dials.findIndex(dial => dial.module === module)
  return { fullBleed: true, default: async (demo: DemoContext) => {
    const view = await open(demo, name)
    demo.onDispose(view.destroy)
    demo.signal.throwIfAborted()
    if (view.source) download(name, view.source, demo.signal)
    const values = initial(scene, module)
    const frame: Frame = { time: scene.start, travel: .5, look: [0, 0], values, focus: index + 1 }
    const order = [index, ...Array.from(values.keys()).filter(i => i !== index)]
    const sliders = order.map(i => demo.slider(scene.dials[i].label, 0, 100, values[i]))
    const travel = demo.slider('Camera', 0, 100, 50)
    demo.frame((_, elapsed) => {
      frame.time = scene.start + elapsed
      frame.travel = travel() / 100
      order.forEach((i, pos) => { values[i] = sliders[pos]() })
      view.draw(frame)
    })
  } }
}

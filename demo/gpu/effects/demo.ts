import type { DemoContext } from '../../context.js'
import { gpu } from '../device.js'
import { landscape, type Frame } from './render.js'
import { initial, scenes } from './scenes.js'

/** Put the selected module's control first, keeping the same shader and units as the landing page. */
export function effect(name: string, module: string) {
  const scene = scenes[name]
  const index = scene.dials.findIndex(dial => dial.module === module)
  return { default: async (demo: DemoContext) => {
    const { context, device, animate } = await gpu(demo)
    const view = await landscape(device, context, scene, demo.signal)
    demo.onDispose(view.dispose)
    const values = initial(scene, module)
    const frame: Frame = { time: scene.start, travel: .5, look: [0, 0], values, focus: index + 1 }
    const order = [index, ...Array.from(values.keys()).filter(i => i !== index)]
    const sliders = order.map(i => demo.slider(scene.dials[i].label, 0, 100, values[i]))
    const travel = demo.slider('Camera', 0, 100, 50)
    animate(dt => {
      frame.time += dt
      frame.travel = travel() / 100
      order.forEach((i, pos) => { values[i] = sliders[pos]() })
      view.draw(frame)
    })
  } }
}

import type { DemoContext } from '../../context.js'
import { glView } from '../../gl/render.js'
import { gpu } from '../device.js'
import { landscape, type Frame } from './render.js'
import { initial, scenes, type Scene } from './scenes.js'

async function open(demo: DemoContext, name: string, scene: Scene) {
  if (scene.api === 'webgl2') {
    const view = await glView(demo.canvas, scene, demo.signal)
    return { draw: view.draw, dispose: view.destroy, animate: demo.frame }
  }
  if (demo.backend === 'webgl2') {
    const { glLandscape } = await import('../../gl/landscape.js')
    const view = await glLandscape(demo.canvas, name, scene, demo.signal)
    view.download(demo.signal)
    return { draw: view.draw, dispose: view.destroy, animate: demo.frame }
  }
  const { context, device, animate } = await gpu(demo)
  const view = await landscape(device, context, scene, demo.signal)
  return { draw: view.draw, dispose: view.dispose, animate }
}

/** Put the selected module's control first, keeping the same shader and units as the landing page. */
export function effect(name: string, module: string) {
  const scene = scenes[name]
  const index = scene.dials.findIndex(dial => dial.module === module)
  return { default: async (demo: DemoContext) => {
    const { draw, dispose, animate } = await open(demo, name, scene)
    demo.onDispose(dispose)
    demo.signal.throwIfAborted()
    const values = initial(scene, module)
    const frame: Frame = { time: scene.start, travel: .5, look: [0, 0], values, focus: index + 1 }
    const order = [index, ...Array.from(values.keys()).filter(i => i !== index)]
    const sliders = order.map(i => demo.slider(scene.dials[i].label, 0, 100, values[i]))
    const travel = demo.slider('Camera', 0, 100, 50)
    animate(dt => {
      frame.time += dt
      frame.travel = travel() / 100
      order.forEach((i, pos) => { values[i] = sliders[pos]() })
      draw(frame)
    })
  } }
}

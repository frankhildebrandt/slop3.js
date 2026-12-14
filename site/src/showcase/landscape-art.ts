import { glView } from '../../../demo/gl/render.js'
import { landscape, type Frame } from '../../../demo/gpu/effects/render.js'
import { initial, scenes } from '../../../demo/gpu/effects/scenes.js'

/** Render the same initial frame as the motion-reduced landscape. */
export async function still(device: GPUDevice, id: string, width: number, height: number) {
  const scene = scenes[id]
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const frame: Frame = { time: scene.start, travel: .5, look: [0, 0], values: initial(scene) }
  if (scene.api === 'webgl2') {
    const view = await glView(canvas, scene)
    return capture(() => view.draw(frame), view.destroy)
  }
  const view = await landscape(device, canvas.getContext('webgpu')!, scene)
  return capture(() => view.draw(frame), view.dispose)

  function capture(draw: () => void, dispose: () => void) {
    try {
      draw()
      return canvas.toDataURL('image/webp', .94)
    } finally {
      dispose()
    }
  }
}

import { landscape } from '../../../demo/gpu/effects/render.js'
import { initial, scenes } from '../../../demo/gpu/effects/scenes.js'

/** Render the same initial frame as the motion-reduced landscape. */
export async function still(device: GPUDevice, id: string, width: number, height: number) {
  const scene = scenes[id]
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const view = await landscape(device, canvas.getContext('webgpu')!, scene)
  try {
    view.draw({ time: scene.start, travel: .5, look: [0, 0], values: initial(scene) })
    return canvas.toDataURL('image/webp', .94)
  } finally {
    view.dispose()
  }
}

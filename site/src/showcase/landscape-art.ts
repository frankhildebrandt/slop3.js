import { landscape, type Frame } from '../../../demo/gpu/effects/render.js'
import { initial, scenes } from '../../../demo/gpu/effects/scenes.js'

/** Render the camera for portrait displays separately. Downsample the wide frame for the index. */
export async function still(device: GPUDevice, id: string) {
  const scene = scenes[id]
  const canvas = document.createElement('canvas')
  canvas.width = 1600
  canvas.height = 900
  const thumb = document.createElement('canvas')
  thumb.width = 544
  thumb.height = 306
  const ctx = thumb.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  const frame: Frame = { time: scene.start, travel: .5, look: [0, 0], values: initial(scene) }
  const view = await landscape(device, canvas.getContext('webgpu')!, id)
  try {
    view.draw(frame)
    ctx.drawImage(canvas, 0, 0, thumb.width, thumb.height)
    const full = canvas.toDataURL('image/webp', .94)
    canvas.width = 640
    canvas.height = 960
    view.draw(frame)
    return { full, portrait: canvas.toDataURL('image/webp', .89), thumb: thumb.toDataURL('image/webp', .87) }
  } finally {
    view.dispose()
  }
}

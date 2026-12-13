import { landscape } from '../../examples/voxel-sections.js'
import type { DemoContext } from '../context.js'
import { gpu } from '../gpu/device.js'
import { colorSection, partition, sectionSize } from './partition.js'

export default async function voxelSections(demo: DemoContext) {
  const { canvas, signal, slider, toggle, stats, onDispose } = demo
  const { device, context, animate } = await gpu(demo)
  signal.throwIfAborted()
  const format = navigator.gpu.getPreferredCanvasFormat()
  context.configure({ device, format, alphaMode: 'premultiplied' })
  const scene = landscape(device, format, sectionSize)
  let depth: GPUTexture | undefined
  onDispose(() => {
    depth?.destroy()
    scene.dispose()
  })
  const terrain = partition()
  const colored = terrain.map(colorSection)
  const total = terrain.reduce((sum, chunk) => sum + chunk.surface.indices.length / 3, 0)
  let chunks = terrain
  const zoom = slider('Zoom', .7, 5, 1, .1)
  const pan = slider('Pan', -24, 24, 0, .5)
  const orbit = toggle('Orbit', true)
  const showSections = toggle('Section colors', false)
  let yaw = .65
  const up = Math.cos(.52), tilt = Math.sin(.52)
  animate(dt => {
    const { width, height } = canvas
    const next = showSections() ? colored : terrain
    if (chunks !== next) {
      for (const chunk of chunks) scene.remove(chunk)
      chunks = next
    }
    if (!depth || depth.width !== width || depth.height !== height) {
      depth?.destroy()
      depth = device.createTexture({ size: [width, height], format: 'depth24plus', usage: GPUTextureUsage.RENDER_ATTACHMENT })
    }
    if (orbit()) yaw += dt * .18
    const c = Math.cos(yaw), s = Math.sin(yaw)
    const scale = Math.min(width / 21, height / 19) * zoom()
    const projection = [scale / width, 0, 0, 0, 0, scale / height, 0, 0, 0, 0, .01, 0, 0, 0, .5, 1]
    const view = [c, -s * tilt, -s * up, 0, 0, up, -tilt, 0, -s, -c * tilt, -c * up, 0, -pan(), -4 * up, 4 * tilt, 1]
    const command = device.createCommandEncoder()
    const pass = command.beginRenderPass({
      colorAttachments: [{ view: context.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store' }],
      depthStencilAttachment: { view: depth.createView(), depthLoadOp: 'clear', depthClearValue: 1, depthStoreOp: 'discard' },
    })
    const result = scene.draw(pass, chunks, projection, view)
    pass.end()
    device.queue.submit([command.finish()])
    const triangles = result?.triangles ?? 0
    stats({ Sections: chunks.length, Draws: result?.calls ?? 0, Triangles: triangles, 'Culled tris': total - triangles })
  })
}

import type { VoxelSection } from 'slop3.js/voxel/sections'
import { context as contextFor } from '../gl/context.js'
import { landscape } from '../../examples/voxel-sections.js'
import type { DemoContext } from '../context.js'
import { gpu } from '../gpu/device.js'
import { colorSection, partition, sectionSize } from './partition.js'

async function gpuTerrain(demo: DemoContext) {
  const { canvas, signal, onDispose } = demo
  const { device, context } = await gpu(demo)
  signal.throwIfAborted()
  const format = navigator.gpu.getPreferredCanvasFormat()
  context.configure({ device, format, alphaMode: 'premultiplied' })
  const scene = landscape(device, format, sectionSize)
  let depth: GPUTexture | undefined
  onDispose(() => depth?.destroy())
  function draw(chunks: VoxelSection[], projection: number[], view: number[]) {
    const { width, height } = canvas
    if (!depth || depth.width !== width || depth.height !== height) {
      depth?.destroy()
      depth = device.createTexture({ size: [width, height], format: 'depth24plus', usage: GPUTextureUsage.RENDER_ATTACHMENT })
    }
    const command = device.createCommandEncoder()
    const pass = command.beginRenderPass({
      colorAttachments: [{ view: context.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store' }],
      depthStencilAttachment: { view: depth.createView(), depthLoadOp: 'clear', depthClearValue: 1, depthStoreOp: 'discard' },
    })
    const result = scene.draw(pass, chunks, projection, view)
    pass.end()
    device.queue.submit([command.finish()])
    return result
  }
  return { ...scene, draw }
}

export default async function voxelSections(demo: DemoContext) {
  const { canvas, slider, toggle, stats } = demo
  const terrain = partition()
  const scene = demo.backend === 'webgl2'
    ? (await import('../../examples/voxel-webgl-sections.js')).glTerrain(contextFor(demo, true), sectionSize, terrain)
    : await gpuTerrain(demo)
  demo.onDispose(scene.dispose)
  demo.signal.throwIfAborted()
  const colored = terrain.map(colorSection)
  const total = terrain.reduce((sum, chunk) => sum + chunk.surface.indices.length / 3, 0)
  let chunks = terrain
  const zoom = slider('Zoom', .7, 5, 1, .1)
  const pan = slider('Pan', -24, 24, 0, .5)
  const orbit = toggle('Orbit', true)
  const showSections = toggle('Section colors', false)
  let yaw = .65
  const up = Math.cos(.52), tilt = Math.sin(.52)
  demo.frame(dt => {
    const { width, height } = canvas
    const next = showSections() ? colored : terrain
    if (chunks !== next) {
      for (const chunk of chunks) scene.remove(chunk)
      chunks = next
    }
    if (orbit()) yaw += dt * .18
    const c = Math.cos(yaw), s = Math.sin(yaw)
    const scale = Math.min(width / 21, height / 19) * zoom()
    const projection = [scale / width, 0, 0, 0, 0, scale / height, 0, 0, 0, 0, .01, 0, 0, 0, .5, 1]
    const view = [c, -s * tilt, -s * up, 0, 0, up, -tilt, 0, -s, -c * tilt, -c * up, 0, -pan(), -4 * up, 4 * tilt, 1]
    const result = scene.draw(chunks, projection, view)
    const triangles = result?.triangles ?? 0
    stats({ Sections: chunks.length, Draws: result?.calls ?? 0, Triangles: triangles, 'Culled tris': total - triangles })
  })
}

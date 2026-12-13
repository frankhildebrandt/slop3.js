import { cubeFaces, SurfaceBuffer } from 'slop3.js/voxel/surfaces'
import type { VoxelSection } from 'slop3.js/voxel/sections'
import { landscape } from '../../examples/voxel-sections.js'
import type { DemoContext } from '../context.js'
import { gpu } from '../gpu/device.js'
import { island, key } from './island.js'

const size = 4

/** Share neighbor tests across section boundaries while keeping all positions local. */
function partition() {
  const blocks = island(12, 0)
  const chunks = new Map<number, { x: number, y: number, z: number, mesh: SurfaceBuffer }>()
  const origin = (n: number) => Math.floor(n / size) * size
  for (const { x, y, z, color } of blocks.values()) {
    const id = key(origin(x), origin(y), origin(z))
    let chunk = chunks.get(id)
    if (!chunk) {
      chunk = { x: origin(x), y: origin(y), z: origin(z), mesh: new SurfaceBuffer(cubeFaces) }
      chunks.set(id, chunk)
    }
    const { mesh } = chunk
    const first = mesh.colors.length
    mesh.cuboid(x - chunk.x, y - chunk.y, z - chunk.z, [[0, 0, 0], [1, 1, 1]],
      ([dx, dy, dz]) => blocks.has(key(x + dx, y + dy, z + dz)) ? undefined : 0)
    for (let i = first; i < mesh.colors.length; i += 3) {
      mesh.colors[i] = color >> 16
      mesh.colors[i + 1] = color >> 8 & 255
      mesh.colors[i + 2] = color & 255
    }
  }
  const sections: VoxelSection[] = []
  for (const { x, y, z, mesh } of chunks.values()) {
    const surface = mesh.pack()
    if (surface) sections.push({ x, y, z, surface })
  }
  return sections
}

export default async function voxelSections(demo: DemoContext) {
  const { canvas, signal, slider, toggle, stats, onDispose } = demo
  const { device, context, animate } = await gpu(demo)
  signal.throwIfAborted()
  const format = navigator.gpu.getPreferredCanvasFormat()
  context.configure({ device, format, alphaMode: 'premultiplied' })
  const scene = landscape(device, format, size)
  let depth: GPUTexture | undefined
  onDispose(() => {
    depth?.destroy()
    scene.dispose()
  })
  const chunks = partition()
  const zoom = slider('Zoom', .7, 5, 1, .1)
  const pan = slider('Pan', -24, 24, 0, .5)
  const orbit = toggle('Orbit', true)
  let yaw = .65
  const up = Math.cos(.52), tilt = Math.sin(.52)
  animate(dt => {
    const { width, height } = canvas
    if (!depth || depth.width !== width || depth.height !== height) {
      depth?.destroy()
      depth = device.createTexture({ size: [width, height], format: 'depth24plus', usage: GPUTextureUsage.RENDER_ATTACHMENT })
    }
    if (orbit()) yaw += dt * .18
    const c = Math.cos(yaw), s = Math.sin(yaw)
    const scale = Math.min(width / 21, height / 16) * zoom()
    const projection = [scale / width, 0, 0, 0, 0, scale / height, 0, 0, 0, 0, .01, 0, 0, 0, .5, 1]
    const view = [c, -s * tilt, -s * up, 0, 0, up, -tilt, 0, -s, -c * tilt, -c * up, 0, -pan(), -2 * up, 2 * tilt, 1]
    const command = device.createCommandEncoder()
    const pass = command.beginRenderPass({
      colorAttachments: [{ view: context.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store' }],
      depthStencilAttachment: { view: depth.createView(), depthLoadOp: 'clear', depthClearValue: 1, depthStoreOp: 'discard' },
    })
    const result = scene.draw(pass, chunks, projection, view)
    pass.end()
    device.queue.submit([command.finish()])
    stats({ Sections: chunks.length, 'Draw calls': result?.calls ?? 0, Triangles: result?.triangles ?? 0 })
  })
}

import { blit } from '../../examples/webgpu-texture-bindings.js'
import type { DemoContext } from '../context.js'
import { gpu } from './device.js'

/** Two small tiles make nearest and linear magnification easy to compare. */
function tile(device: GPUDevice, warm: boolean) {
  const size = 48
  const pixels = new Uint8Array(size * size * 4)
  const palette = warm ? [0x462966, 0xef5964, 0xffb249, 0xffecbc] : [0x182976, 0x315de1, 0x26c4c0, 0xe6ffdb]
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = (x + .5) / 12, v = (y + .5) / 12
    const flip = (Math.floor(u) + Math.floor(v) + Number(warm)) % 2
    const a = flip ? 1 - u % 1 : u % 1, b = v % 1
    const distance = Math.min(Math.hypot(a, b), Math.hypot(1 - a, 1 - b))
    const rgb = palette[Math.floor(distance * 8) % 4]
    pixels.set([rgb >> 16, rgb >> 8 & 255, rgb & 255, 255], (y * size + x) * 4)
  }
  const texture = device.createTexture({
    size: [size, size], format: 'rgba8unorm', usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
  })
  device.queue.writeTexture({ texture }, pixels, { bytesPerRow: size * 4 }, [size, size])
  return texture
}

export default async function textureBindings(demo: DemoContext) {
  const { signal, canvas, onDispose, toggle, stats } = demo
  const { device, context, animate } = await gpu(demo)
  signal.throwIfAborted()
  const format = navigator.gpu.getPreferredCanvasFormat()
  context.configure({ device, format, alphaMode: 'premultiplied' })
  const image = blit(device, format)
  const cool = tile(device, false), warm = tile(device, true)
  const nearest = device.createSampler(), linear = device.createSampler({ magFilter: 'linear', minFilter: 'linear' })
  onDispose(() => {
    image.dispose()
    cool.destroy()
    warm.destroy()
  })
  const swap = toggle('Warm tile', false)
  const smooth = toggle('Linear filter', false)
  let previous: GPUBindGroup | undefined
  let changes = 0, hits = 0
  animate(() => {
    const encoder = device.createCommandEncoder()
    const view = context.getCurrentTexture().createView()
    const pass = encoder.beginRenderPass({ colorAttachments: [{ view, loadOp: 'clear', storeOp: 'store' }] })
    const size = .84 * Math.min(canvas.width, canvas.height)
    pass.setViewport((canvas.width - size) / 2, (canvas.height - size) / 2, size, size, 0, 1)
    const group = image.draw(pass, swap() ? warm : cool, smooth() ? linear : nearest)
    if (group === previous) hits++
    else changes++
    previous = group
    pass.end()
    device.queue.submit([encoder.finish()])
    stats({ Texture: '48 × 48', 'Groups created': changes, 'Cache hits': hits })
  })
}

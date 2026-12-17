import { blit } from '../../examples/webgpu-texture-bindings.js'
import type { DemoContext } from '../context.js'
import { gpu } from './device.js'

const size = 48

/** Keep the resolution fixed so the pattern can change without replacing the texture. */
function pattern(warm: boolean, repeats: number) {
  const pixels = new Uint8Array(size * size * 4)
  const palette = warm ? [0x462966, 0xef5964, 0xffb249, 0xffecbc] : [0x182976, 0x315de1, 0x26c4c0, 0xe6ffdb]
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = (x + .5) * repeats / size, v = (y + .5) * repeats / size
    const flip = (Math.floor(u) + Math.floor(v) + Number(warm)) % 2
    const a = flip ? 1 - u % 1 : u % 1, b = v % 1
    const distance = Math.min(Math.hypot(a, b), Math.hypot(1 - a, 1 - b))
    const rgb = palette[Math.floor(distance * 8) % 4]
    pixels.set([rgb >> 16, rgb >> 8 & 255, rgb & 255, 255], (y * size + x) * 4)
  }
  return pixels
}

function tile(device: GPUDevice, warm: boolean) {
  const texture = device.createTexture({
    size: [size, size], format: 'rgba8unorm', usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
  })
  return { texture, warm, repeats: 0 }
}

type Samplers = (device: GPUDevice) => { face: GPUSampler; detail: GPUSampler }

export default async function textureBindings(demo: DemoContext, samplers?: Samplers) {
  const { signal, canvas, onDispose, toggle, stats } = demo
  const repeats = demo.slider('Repeats', 1, 12, 4)
  const swap = toggle('Warm tile', false)
  const alternate = samplers ? toggle('Repeat at seams', true) : toggle('Linear filter', false)
  if (demo.backend === 'webgl2') {
    const { tiles } = await import('../gl/tiles.js')
    const draw = await tiles(demo, size, pattern, !!samplers)
    return demo.frame(() => draw(swap(), repeats(), alternate()), 'on-demand')
  }
  const { device, context, animate } = await gpu(demo)
  signal.throwIfAborted()
  const format = navigator.gpu.getPreferredCanvasFormat()
  context.configure({ device, format, alphaMode: 'premultiplied' })
  const image = blit(device, format, !!samplers)
  const cool = tile(device, false), warm = tile(device, true)
  const pair = samplers?.(device)
  const choices = pair ? [pair.face, pair.detail]
    : [device.createSampler(), device.createSampler({ magFilter: 'linear', minFilter: 'linear' })]
  onDispose(() => {
    image.dispose()
    cool.texture.destroy()
    warm.texture.destroy()
  })
  let previous: GPUBindGroup | undefined
  let uploads = 0, changes = 0, hits = 0
  animate(() => {
    const active = swap() ? warm : cool
    if (active.repeats !== repeats()) {
      active.repeats = repeats()
      const pixels = pattern(active.warm, active.repeats)
      device.queue.writeTexture({ texture: active.texture }, pixels, { bytesPerRow: size * 4 }, [size, size])
      uploads++
    }
    const encoder = device.createCommandEncoder()
    const view = context.getCurrentTexture().createView()
    const pass = encoder.beginRenderPass({ colorAttachments: [{ view, loadOp: 'clear', storeOp: 'store' }] })
    const side = .9 * Math.min(canvas.width, canvas.height)
    pass.setViewport((canvas.width - side) / 2, (canvas.height - side) / 2, side, side, 0, 1)
    const group = image.draw(pass, active.texture, choices[Number(alternate())])
    if (group === previous) hits++
    else changes++
    previous = group
    pass.end()
    device.queue.submit([encoder.finish()])
    stats({ Uploads: uploads, 'Groups created': changes, 'Cache hits': hits })
  }, 'on-demand')
}

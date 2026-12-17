import { context as contextFor } from '../gl/context.js'
import { shaders } from '../gl/shaders.js'
import { tiles } from '../../examples/webgpu-render-pipelines.js'
import type { DemoContext } from '../context.js'
import { gpu } from './device.js'

/** Cache both material choices at one and four samples. Resizing only replaces the MSAA attachment. */
export default async function pipelines(demo: DemoContext) {
  const { canvas, toggle, onDispose, stats } = demo
  const warm = toggle('Warm palette', false)
  const smooth = toggle('4× MSAA', true)
  if (demo.backend === 'webgl2') {
    const [{ tiles }, pairs] = await Promise.all([import('../../examples/webgl-multisample.js'), shaders('tiles')])
    demo.signal.throwIfAborted()
    const material = tiles(contextFor(demo), pairs)
    onDispose(material.dispose)
    return demo.frame(() => stats(material.draw(warm(), smooth())), 'on-demand')
  }
  const { device, context, animate } = await gpu(demo)
  demo.signal.throwIfAborted()
  const format = navigator.gpu.getPreferredCanvasFormat()
  context.configure({ device, format, alphaMode: 'premultiplied' })
  const material = tiles(device)
  const seen = new Set<GPURenderPipeline>()
  let msaa: GPUTexture | undefined
  let hits = 0
  onDispose(() => {
    msaa?.destroy()
    material.clear()
    seen.clear()
  })
  animate(() => {
    const { width, height } = canvas
    const samples = smooth() ? 4 : 1
    if (msaa && (msaa.width !== width || msaa.height !== height || samples === 1)) {
      msaa.destroy()
      msaa = undefined
    }
    if (samples > 1) msaa ??= device.createTexture({
      size: [width, height], sampleCount: samples, format, usage: GPUTextureUsage.RENDER_ATTACHMENT,
    })
    const output = context.getCurrentTexture().createView()
    const encoder = device.createCommandEncoder()
    const pass = encoder.beginRenderPass({ colorAttachments: [{
      view: msaa?.createView() ?? output, resolveTarget: msaa ? output : undefined,
      loadOp: 'clear', storeOp: msaa ? 'discard' : 'store',
    }] })
    const side = Math.min(width, height) * .94
    pass.setViewport((width - side) / 2, (height - side) / 2, side, side, 0, 1)
    const pipeline = material.draw(pass, { colorFormat: format, sampleCount: samples }, warm())
    if (seen.has(pipeline)) hits++
    seen.add(pipeline)
    pass.end()
    device.queue.submit([encoder.finish()])
    stats({ Pipelines: seen.size, 'Cache hits': hits, Samples: samples })
  }, 'on-demand')
}

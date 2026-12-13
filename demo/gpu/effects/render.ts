import { common } from './common.js'
import type { Scene } from './scenes.js'

export interface Frame {
  time: number
  travel: number
  look: [number, number]
  values: number[]
  focus?: number
}

/** Compile only the selected scene. A second pass and depth are optional. */
export async function landscape(device: GPUDevice, context: GPUCanvasContext, scene: Scene, signal?: AbortSignal) {
  const { default: program } = await scene.load()
  signal?.throwIfAborted()
  const format = navigator.gpu.getPreferredCanvasFormat()
  function pipeline(shader: string, target: GPUTextureFormat, depth = false) {
    const module = device.createShaderModule({ label: scene.title, code: common + shader })
    return device.createRenderPipelineAsync({
      label: scene.title, layout: 'auto', vertex: { module, entryPoint: 'vertex' },
      fragment: { module, entryPoint: 'fragment', targets: [{ format: target }] },
      depthStencil: depth ? { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'always' } : undefined,
    })
  }
  const [surface, composite] = await Promise.all([
    pipeline(program.fragment, program.post ? 'rgba16float' : format, !!program.post),
    program.post ? pipeline(program.post, format) : undefined,
  ])
  signal?.throwIfAborted()
  context.configure({ device, format })
  const values = new Float32Array(12)
  const buffer = device.createBuffer({ size: values.byteLength, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST })
  const texture = program.texture?.(device)
  const sampler = texture && device.createSampler({
    minFilter: 'linear', magFilter: 'linear', addressModeU: 'repeat', addressModeV: 'repeat', addressModeW: 'repeat',
  })
  function bindings(pipeline: GPURenderPipeline, ...extra: GPUBindingResource[]) {
    return device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0),
      entries: [{ resource: { buffer }, binding: 0 }, ...extra.map((resource, i) => ({ resource, binding: i + 1 }))],
    })
  }
  const group = texture && sampler ? bindings(surface, texture.createView(), sampler) : bindings(surface)
  let targets: ReturnType<typeof attachments> | undefined
  function attachments(width: number, height: number, pipeline: GPURenderPipeline) {
    const make = (format: GPUTextureFormat) => device.createTexture({
      format, size: [width, height], usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
    })
    const color = make('rgba16float'), z = make('depth32float')
    const view = color.createView(), depth = z.createView()
    return {
      width, height, view, depth, group: bindings(pipeline, view, depth),
      dispose() { color.destroy(); z.destroy() },
    }
  }

  function draw(frame: Frame) {
    const { width, height } = context.canvas
    values[0] = width
    values[1] = height
    values[2] = frame.time
    values[3] = frame.travel
    values.set(frame.look, 4)
    values[6] = frame.focus ?? 0
    for (let i = 0; i < frame.values.length; i++) values[8 + i] = frame.values[i] * .01
    device.queue.writeBuffer(buffer, 0, values)
    const encoder = device.createCommandEncoder()
    const output = context.getCurrentTexture().createView()
    if (composite) {
      if (targets?.width !== width || targets.height !== height) {
        targets?.dispose()
        targets = attachments(width, height, composite)
      }
      pass(encoder, surface, group, targets.view, targets.depth)
      pass(encoder, composite, targets.group, output)
    } else pass(encoder, surface, group, output)
    device.queue.submit([encoder.finish()])
  }

  function dispose() {
    targets?.dispose()
    texture?.destroy()
    buffer.destroy()
    context.unconfigure()
  }

  return { draw, dispose }
}

function pass(encoder: GPUCommandEncoder, pipeline: GPURenderPipeline, group: GPUBindGroup,
  view: GPUTextureView, depth?: GPUTextureView) {
  const pass = encoder.beginRenderPass({
    colorAttachments: [{ view, loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 1] }],
    depthStencilAttachment: depth ? { view: depth, depthLoadOp: 'clear', depthStoreOp: 'store', depthClearValue: 1 } : undefined,
  })
  pass.setPipeline(pipeline)
  pass.setBindGroup(0, group)
  pass.draw(3)
  pass.end()
}

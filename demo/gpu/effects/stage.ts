import { common } from './common.js'

type Layer = (pass: GPURenderPassEncoder) => void
type Draw = (encoder: GPUCommandEncoder, output: GPUTextureView) => void
type Resize = (width: number, height: number) => Draw
export type Compose = (stage: Stage) => Promise<Resize>

interface Pipeline {
  color?: GPUTextureFormat | null
  depth?: 'write' | 'read'
  blend?: 'alpha' | 'add'
  mesh?: { vertices: number, instances: number }
}

/** Pipelines and source textures live for the scene. Large render targets only live while it is nearby. */
export class Stage {
  readonly uniform: GPUBuffer
  readonly linear: GPUSampler
  readonly format = navigator.gpu.getPreferredCanvasFormat()
  prepare?: (values: Float32Array) => void
  private readonly buffers: GPUBuffer[] = []
  private readonly inputs: GPUTexture[] = []
  private readonly targets: GPUTexture[] = []

  constructor(readonly device: GPUDevice, private readonly title: string) {
    this.uniform = device.createBuffer({ size: 64, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST })
    this.linear = device.createSampler({ minFilter: 'linear', magFilter: 'linear' })
  }

  buffer(size: number) {
    const buffer = this.device.createBuffer({ size, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST })
    this.buffers.push(buffer)
    return buffer
  }

  input(texture: GPUTexture, options?: GPUTextureViewDescriptor) {
    this.inputs.push(texture)
    return texture.createView(options)
  }

  target(width: number, height: number, format: GPUTextureFormat = 'rgba16float') {
    const texture = this.device.createTexture({
      size: [width, height], format, usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
    })
    this.targets.push(texture)
    return texture.createView()
  }

  /** Compile once, bind once per set of inputs, then issue only the draw on each frame. */
  async layer(shader: string, { color = this.format, depth, blend, mesh }: Pipeline = {}) {
    const label = this.title
    const module = this.device.createShaderModule({ label, code: common + shader })
    const pipeline = await this.device.createRenderPipelineAsync({
      label, layout: 'auto', vertex: { module, entryPoint: mesh ? 'mesh' : 'vertex' },
      fragment: { module, entryPoint: 'fragment', targets: color === null ? [] : [{
        format: color, blend: blend && {
          color: { srcFactor: 'src-alpha', dstFactor: blend === 'add' ? 'one' : 'one-minus-src-alpha' },
          alpha: { srcFactor: 'zero', dstFactor: 'one' },
        },
      }] },
      depthStencil: depth && { format: 'depth32float', depthWriteEnabled: depth === 'write', depthCompare: 'less-equal' },
    })
    return (...inputs: GPUBindingResource[]): Layer => {
      const group = this.device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [{ resource: { buffer: this.uniform }, binding: 0 },
          ...inputs.map((resource, i) => ({ resource, binding: i + 1 }))],
      })
      return pass => {
        pass.setPipeline(pipeline)
        pass.setBindGroup(0, group)
        pass.draw(mesh?.vertices ?? 3, mesh?.instances ?? 1)
      }
    }
  }

  release() {
    for (const target of this.targets) target.destroy()
    this.targets.length = 0
  }

  dispose() {
    this.release()
    for (const texture of this.inputs) texture.destroy()
    for (const buffer of this.buffers) buffer.destroy()
    this.uniform.destroy()
  }
}

export function paint(encoder: GPUCommandEncoder, color: GPUTextureView | null, layers: Layer[], depth?: GPUTextureView) {
  const pass = encoder.beginRenderPass({
    colorAttachments: color === null ? [] : [{ view: color, loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 1] }],
    depthStencilAttachment: depth && { view: depth, depthLoadOp: 'clear', depthStoreOp: 'store', depthClearValue: 1 },
  })
  for (const layer of layers) layer(pass)
  pass.end()
}

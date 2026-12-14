import { common } from './common.js'
import type { Draw, ImageSpec, Pixels, Pipeline, Stage, TargetFormat } from './stage.js'

type Layer = (pass: GPURenderPassEncoder) => void
type Surface = GPUTextureView

/** Pipelines and source textures live for the scene. Large render targets only live while it is nearby. */
export class GpuStage implements Stage<GPUBindingResource, Surface, Layer> {
  readonly uniform: GPUBuffer
  readonly linear: GPUSampler
  readonly format = navigator.gpu.getPreferredCanvasFormat()
  prepare?: (values: Float32Array, seconds: number) => void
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
    return {
      view: { buffer },
      write: (values: Float32Array<ArrayBuffer>) => this.device.queue.writeBuffer(buffer, 0, values),
    }
  }

  sampler(options: GPUSamplerDescriptor) {
    return this.device.createSampler(options)
  }

  texture({ size, format, depth = 1, cube }: ImageSpec, levels = 1) {
    const layers = cube ? 6 : depth
    const texture = this.device.createTexture({
      size: [size, size, layers], format, mipLevelCount: levels, dimension: depth > 1 ? '3d' : '2d',
      usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
    })
    this.inputs.push(texture)
    const view = texture.createView(cube ? { dimension: 'cube' } : {})
    const bytes = format === 'r8unorm' ? 1 : format === 'rgba32float' ? 16 : 4
    return {
      view,
      update: (pixels: Pixels, level = 0) => {
        const side = size >> level
        this.device.queue.writeTexture({ texture, mipLevel: level }, pixels,
          { bytesPerRow: side * bytes, rowsPerImage: side }, [side, side, layers])
        return view
      },
    }
  }

  target(width: number, height: number, format: TargetFormat = 'rgba16float') {
    const texture = this.device.createTexture({
      size: [width, height], format, usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
    })
    this.targets.push(texture)
    return texture.createView()
  }

  async layer(shader: string, options: Pipeline = {}) {
    const bind = await this.pipeline(common + shader, options, 'fragment')
    return (...inputs: GPUBindingResource[]) => bind({ buffer: this.uniform }, ...inputs)
  }

  /** Compile a complete module once. Bind the frame block and inputs only when the resources change. */
  async pipeline(code: string, options: Pipeline = {}, entryPoint = 'main') {
    const { color = this.format, depth, blend, mesh } = options
    const label = this.title
    const module = this.device.createShaderModule({ label, code })
    const pipeline = await this.device.createRenderPipelineAsync({
      label, layout: 'auto', vertex: { module, entryPoint: mesh ? 'mesh' : 'vertex' },
      fragment: { module, entryPoint, targets: color === null ? [] : [{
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
        entries: inputs.map((resource, binding) => ({ resource, binding })),
      })
      return pass => {
        pass.setPipeline(pipeline)
        pass.setBindGroup(0, group)
        pass.draw(mesh?.vertices ?? 3, mesh?.instances ?? 1)
      }
    }
  }

  submit(values: Float32Array<ArrayBuffer>, render: Draw<Surface, Layer>, output: Surface) {
    this.device.queue.writeBuffer(this.uniform, 0, values)
    const encoder = this.device.createCommandEncoder()
    render((color, layers, depth) => paint(encoder, color === 'screen' ? output : color, layers, depth))
    this.device.queue.submit([encoder.finish()])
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

function paint(encoder: GPUCommandEncoder, color: GPUTextureView | null, layers: Layer[], depth?: GPUTextureView) {
  const pass = encoder.beginRenderPass({
    colorAttachments: color === null ? [] : [{ view: color, loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 1] }],
    depthStencilAttachment: depth && { view: depth, depthLoadOp: 'clear', depthStoreOp: 'store', depthClearValue: 1 },
  })
  for (const layer of layers) layer(pass)
  pass.end()
}

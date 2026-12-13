import { RenderPipelines } from 'slop3.js/webgpu/render-pipelines'
import { TextureBindings } from 'slop3.js/webgpu/texture-bindings'
import { uniformLayout } from 'slop3.js/webgpu/uniform-block'
import { finish, type Mesh } from './mesh.js'
import shader from './studio.wgsl?raw'

export interface Pose {
  yaw: number
  pitch: number
  height: number
  spacing: number
  /** Only the modular cube has independent blocks and contact shadows. */
  spread?: number
  blueprint?: number
  lift?: number
  time?: number
}

const layout = uniformLayout('Frame', { vectors: ['orbit', 'lens', 'motion'] })
const materials = Object.entries(finish).map(([name, id]) => 'const ' + name.toUpperCase() + ' = ' + id + 'u;')
const samples = 4
const depthFormat = 'depth24plus'

/** One device, material atlas and pipeline serve all views. Each draw submits its uniforms before reuse. */
export function studio(device: GPUDevice, pixels: Uint8Array<ArrayBuffer>) {
  const width = Math.sqrt(pixels.length / 12)
  const size = [width, width * 3]
  const format = navigator.gpu.getPreferredCanvasFormat()
  const atlas = device.createTexture({
    size, format: 'rgba8unorm', usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
  })
  device.queue.writeTexture({ texture: atlas }, pixels, { bytesPerRow: 4 * width }, size)
  const brush = device.createSampler({ magFilter: 'linear', minFilter: 'linear' })
  const uniform = device.createBuffer({ size: layout.byteLength, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST })
  const frame = layout.create()
  const bindings = new TextureBindings(device, { uniform, bindings: { atlas: '2d', brush: 'sampler' } })
  const input = bindings.get({ atlas, brush })
  const module = device.createShaderModule({
    code: [layout.wgsl, '@group(0) @binding(0) var<uniform> frame: Frame;', bindings.wgsl, ...materials, shader].join('\n'),
  })
  const blend: GPUBlendComponent = { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' }
  const pipelines = new RenderPipelines(device, () => ({
    layout: device.createPipelineLayout({ bindGroupLayouts: [bindings.layout] }),
    vertex: {
      module, entryPoint: 'vertex', buffers: [{
        arrayStride: 64,
        attributes: [0, 1, 2, 3].map(shaderLocation => ({
          shaderLocation, format: 'float32x4', offset: shaderLocation * 16,
        })),
      }],
    },
    fragment: { module, entryPoint: 'pixel' },
    primitive: { cullMode: 'back' },
    color: { blend: { color: blend, alpha: blend } },
    depthStencil: { depthWriteEnabled: true, depthCompare: 'less' },
  }))
  const pipeline = pipelines.get('studio', { colorFormat: format, depthFormat, sampleCount: samples })

  function buffer(data: Mesh[keyof Mesh], usage: GPUBufferUsageFlags) {
    const storage = device.createBuffer({ size: data.byteLength, usage: usage | GPUBufferUsage.COPY_DST })
    device.queue.writeBuffer(storage, 0, data)
    return storage
  }

  return function mount(canvas: HTMLCanvasElement, mesh: Mesh) {
    const context = canvas.getContext('webgpu')
    if (!context) throw new Error('WebGPU canvas unavailable.')
    context.configure({ device, format, alphaMode: 'premultiplied' })
    const vertices = buffer(mesh.vertices, GPUBufferUsage.VERTEX)
    const indices = buffer(mesh.indices, GPUBufferUsage.INDEX)
    const count = mesh.indices.length
    let color: GPUTexture | undefined, depth: GPUTexture | undefined

    function draw({ yaw, pitch, height, spacing, spread, blueprint = 0, lift = 0, time = 0 }: Pose) {
      const output = context!.getCurrentTexture()
      if (!color || color.width !== output.width || color.height !== output.height) {
        color?.destroy()
        depth?.destroy()
        const target = {
          size: [output.width, output.height], usage: GPUTextureUsage.RENDER_ATTACHMENT, sampleCount: samples,
        }
        color = device.createTexture({ ...target, format })
        depth = device.createTexture({ ...target, format: depthFormat })
      }
      frame.set('orbit', Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch))
      const aspect = output.height / output.width
      frame.set('lens', aspect, height * Math.max(1, .95 * aspect), spacing, blueprint)
      frame.set('motion', lift, Number(spread !== undefined), time, spread ?? 0)
      device.queue.writeBuffer(uniform, 0, frame.data)
      const encoder = device.createCommandEncoder()
      const pass = encoder.beginRenderPass({
        colorAttachments: [{
          view: color.createView(), resolveTarget: output.createView(), loadOp: 'clear', storeOp: 'discard',
        }],
        depthStencilAttachment: {
          view: depth!.createView(), depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'discard',
        },
      })
      pass.setPipeline(pipeline)
      pass.setBindGroup(0, input)
      pass.setVertexBuffer(0, vertices)
      pass.setIndexBuffer(indices, 'uint32')
      pass.drawIndexed(count)
      pass.end()
      device.queue.submit([encoder.finish()])
    }

    function dispose() {
      color?.destroy()
      depth?.destroy()
      vertices.destroy()
      indices.destroy()
      context!.unconfigure()
    }
    return { draw, dispose }
  }
}

export type Studio = ReturnType<typeof studio>

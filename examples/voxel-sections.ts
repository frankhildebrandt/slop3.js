import { VoxelSections, type VoxelSection } from 'slop3.js/voxel/sections'
import { uniformLayout } from 'slop3.js/webgpu/uniform-block'

/** Use a color pass with a depth24plus attachment cleared to 1. Submit before drawing another camera. */
export function landscape(device: GPUDevice, format: GPUTextureFormat, sectionSize: number) {
  const sections = new VoxelSections(device, { sectionSize, group: 1 })
  const camera = uniformLayout('Camera', { matrices: ['projection', 'view'] })
  const frame = camera.create()
  const buffer = device.createBuffer({ size: camera.byteLength, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST })
  const layout = device.createBindGroupLayout({ entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX, buffer: {} }] })
  const group = device.createBindGroup({ layout, entries: [{ binding: 0, resource: { buffer } }] })
  const module = device.createShaderModule({ code: /* wgsl */ `
    ${sections.wgsl}
    ${camera.wgsl}
    @group(0) @binding(0) var<uniform> camera: Camera;
    struct Out { @builtin(position) position: vec4f, @location(0) rgb: vec3f }
    @vertex fn vs(@builtin(vertex_index) i: u32) -> Out {
      let v = pullVertex(i);
      let world = vec4f(origin(v) + v.position, 1.);
      let shade = .74 + dot(normal(v), vec3f(-.14, .26, .08));
      return Out(camera.projection * camera.view * world, unpack4x8unorm(v.color).rgb * shade);
    }
    @fragment fn fs(input: Out) -> @location(0) vec4f { return vec4f(input.rgb, 1.); }
  ` })
  const pipeline = device.createRenderPipeline({
    layout: device.createPipelineLayout({ bindGroupLayouts: [layout, sections.layout] }),
    vertex: { module, entryPoint: 'vs' },
    fragment: { module, entryPoint: 'fs', targets: [{ format }] },
    depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' },
  })

  return {
    draw(pass: GPURenderPassEncoder, items: readonly VoxelSection[], projection: ArrayLike<number>, view: ArrayLike<number>) {
      return sections.draw(pass, items, { projection, view, bind() {
        frame.matrix('projection', projection)
        frame.matrix('view', view)
        device.queue.writeBuffer(buffer, 0, frame.data)
        pass.setPipeline(pipeline)
        pass.setBindGroup(0, group)
      } })
    },
    remove: (section: VoxelSection) => sections.remove(section),
    dispose() {
      sections.dispose()
      buffer.destroy()
    },
  }
}

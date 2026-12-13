import { MeshBatches } from 'slop3.js/webgpu/batches'

/** Draw two meshes in one call. The caller supplies a configured WebGPU canvas and its device. */
export function triangles(device: GPUDevice, format: GPUTextureFormat) {
  const batches = new MeshBatches(device, { vertexStride: 8, verticesPerPage: 6, indicesPerPage: 6, meshesPerPage: 2 })
  const module = device.createShaderModule({ code: `
    struct Vertex { xy: vec2f }
    ${batches.wgsl}
    @vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
      return vec4f(pullVertex(i).xy, 0., 1.);
    }
    @fragment fn fs() -> @location(0) vec4f { return vec4f(.1, .65, .85, 1.); }
  ` })
  const pipeline = device.createRenderPipeline({
    layout: device.createPipelineLayout({ bindGroupLayouts: [batches.layout] }),
    vertex: { module, entryPoint: 'vs' },
    fragment: { module, entryPoint: 'fs', targets: [{ format }] },
  })
  const indices = new Uint32Array([0, 1, 2])
  const left = batches.upload(new Float32Array([-.9, -.5, -.1, -.5, -.5, .5]), indices)
  const right = batches.upload(new Float32Array([.1, -.5, .9, -.5, .5, .5]), indices)
  return {
    draw(view: GPUTextureView) {
      const command = device.createCommandEncoder()
      const pass = command.beginRenderPass({
        colorAttachments: [{ view, loadOp: 'clear', clearValue: [0, 0, 0, 1], storeOp: 'store' }],
      })
      pass.setPipeline(pipeline)
      const stats = batches.draw(pass, [left, right])
      pass.end()
      device.queue.submit([command.finish()])
      return stats
    },
    dispose: () => batches.dispose(),
  }
}

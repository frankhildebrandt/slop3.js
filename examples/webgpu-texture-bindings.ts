import { TextureBindings } from 'slop3.js/webgpu/texture-bindings'

export function imageShader(declarations: string) {
  return /* wgsl */ `
    ${declarations}
    struct Out { @builtin(position) position: vec4f, @location(0) uv: vec2f }
    @vertex fn vs(@builtin(vertex_index) i: u32) -> Out {
      let uv = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
      return Out(vec4f(uv * vec2f(2., -2.) + vec2f(-1., 1.), 0., 1.), uv);
    }
    @fragment fn fs(input: Out) -> @location(0) vec4f {
      return textureSample(albedo, imageSampler, input.uv);
    }
  `
}

/** Blit a filterable texture into the current viewport. The caller owns the pass, texture and sampler. */
export function blit(device: GPUDevice, format: GPUTextureFormat) {
  const images = new TextureBindings(device, { bindings: { albedo: '2d', imageSampler: 'sampler' } })
  const module = device.createShaderModule({ code: imageShader(images.wgsl) })
  const pipeline = device.createRenderPipeline({
    layout: device.createPipelineLayout({ bindGroupLayouts: [images.layout] }),
    vertex: { module, entryPoint: 'vs' },
    fragment: { module, entryPoint: 'fs', targets: [{ format }] },
  })
  return {
    draw(pass: GPURenderPassEncoder, albedo: GPUTexture, imageSampler: GPUSampler) {
      const group = images.get({ albedo, imageSampler })
      pass.setPipeline(pipeline)
      pass.setBindGroup(0, group)
      pass.draw(3)
      return group
    },
    dispose: () => images.clear(),
  }
}

import { TextureBindings } from 'slop3.js/webgpu/texture-bindings'

export function imageShader(declarations: string, border = false) {
  return /* wgsl */ `
    ${declarations}
    struct Out { @builtin(position) position: vec4f, @location(0) uv: vec2f }
    @vertex fn vs(@builtin(vertex_index) i: u32) -> Out {
      let uv = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
      return Out(vec4f(uv * vec2f(2., -2.) + vec2f(-1., 1.), 0., 1.), uv);
    }
    @fragment fn fs(input: Out) -> @location(0) vec4f {
      let uv = ${border ? 'input.uv * 1.5 - .25' : 'input.uv'};
      return textureSample(albedo, imageSampler, uv);
    }
  `
}

/** Blit a filterable texture. Enable the border to inspect sampling outside the unit square. */
export function blit(device: GPUDevice, format: GPUTextureFormat, border = false) {
  const images = new TextureBindings(device, { bindings: { albedo: '2d', imageSampler: 'sampler' } })
  const module = device.createShaderModule({ code: imageShader(images.wgsl, border) })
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

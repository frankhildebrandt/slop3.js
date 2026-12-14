import assert from 'node:assert/strict'
import { surfaceGrainWgsl } from 'slop3.js/webgpu/surface-detail'

/** The lookup grid occupies only the corner of the texture. Neighbouring alpha bytes are material data. */
export async function checkDetail(page) {
  const code = surfaceGrainWgsl({ columns: 1, tile: 4, gutter: 0, slots: 2 }) + `
    @group(0) @binding(0) var image: texture_2d<f32>;
    @group(0) @binding(1) var brush: sampler;

    @vertex fn vertex(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
      let p = array(vec2f(-1., -1.), vec2f(3., -1.), vec2f(-1., 3.));
      return vec4f(p[i], 0., 1.);
    }
    @fragment fn probe() -> @location(0) vec4f {
      let sample = surfaceGrain(vec2f(.5), 2., .2, image, brush);
      let outside = surfaceGrain(vec2f(1.5, .5), 2., .2, image, brush);
      return vec4f(sample.x, -sample.z, outside.x, outside.w);
    }
  `
  const pixel = await page.evaluate(async code => {
    const device = await (await navigator.gpu.requestAdapter()).requestDevice()
    try {
      const module = device.createShaderModule({ code })
      const format = 'rgba8unorm'
      const pipeline = await device.createRenderPipelineAsync({
        layout: 'auto', vertex: { module }, fragment: { module, targets: [{ format }] },
      })
      const image = device.createTexture({ size: [4, 4], format, usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST })
      const pixels = Array.from({ length: 16 }, (_, i) => [192, 128, 64, i < 2 ? 1 : 128])
      device.queue.writeTexture({ texture: image }, new Uint8Array(pixels.flat()), { bytesPerRow: 16 }, [4, 4])
      const target = device.createTexture({ size: [1, 1], format, usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC })
      const result = device.createBuffer({ size: 4, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ })
      const encoder = device.createCommandEncoder()
      const pass = encoder.beginRenderPass({ colorAttachments: [{ view: target.createView(), loadOp: 'clear', storeOp: 'store' }] })
      pass.setPipeline(pipeline)
      pass.setBindGroup(0, device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [{ binding: 0, resource: image.createView() }, { binding: 1, resource: device.createSampler() }],
      }))
      pass.draw(3)
      pass.end()
      encoder.copyTextureToBuffer({ texture: target }, { buffer: result }, [1, 1])
      device.queue.submit([encoder.finish()])
      await result.mapAsync(GPUMapMode.READ)
      return [...new Uint8Array(result.getMappedRange())]
    } finally {
      device.destroy()
    }
  }, code)
  for (const [i, value] of [.5, .3, 0, .2].entries()) {
    assert.ok(Math.abs(pixel[i] / 255 - value) < 1 / 255, 'Unexpected detail sample ' + pixel)
  }
}

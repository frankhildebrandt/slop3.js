import assert from 'node:assert/strict'
import { buoyancy } from 'slop3.js/animation/buoyancy'
import { coastDepthWgsl } from 'slop3.js/webgpu/coast-depth'
import { oceanGridWgsl, swellVisibility } from 'slop3.js/webgpu/ocean-grid'
import { oceanWaves, swellSampler } from 'slop3.js/webgpu/ocean-waves'

/** Compare both raw phases and the complete grid displacement, including shallow water and mirrored waves. */
export async function checkSwell(page) {
  const settings = { mainFrequency: .33, crossFrequency: .77, crossHeight: .31, crossDirection: [-.8, .6] }
  const sample = swellSampler(settings)
  const fade = { near: [1, 3], far: [10, 19] }
  const shader = oceanWaves(settings).phases + coastDepthWgsl(16) + oceanGridWgsl(15, fade) + `
    @group(0) @binding(0) var<storage, read_write> heights: array<vec2f>;
    @group(0) @binding(1) var chart: texture_2d<f32>;
    @group(0) @binding(2) var linear: sampler;
    @compute @workgroup_size(8, 8) fn compute(@builtin(global_invocation_id) id: vec3u) {
      let p = vec2f(id.xy) - vec2f(16.);
      let h = seaHeading(p, vec2f(.6, .8), vec2f(19., -7.));
      let raw = 1.75 * seaCrest(seaPhases(h, vec2f(2., 7.)), vec2f(1.));
      let model = mat4x4f(vec4f(32.,0.,0.,0.), vec4f(0.,1.,0.,0.), vec4f(0.,0.,32.,0.), vec4f(0.,0.,0.,1.));
      let pos = vec3f(p.x, 0., p.y) / 32.;
      let grid = displaceWater(pos, model, vec3f(0.), -16., 1.,
        vec2f(.6,.8), vec2f(2.,7.), vec2f(19.,-7.), 1.75, vec2f(8.,6.), vec2f(-2.,3.), .375,
        vec2f(-8.), vec2f(16.), vec2f(1.), 1., chart, linear);
      heights[id.x + 32u * id.y] = vec2f(raw, grid.y);
    }
  `
  const heights = await page.evaluate(async code => {
    const device = await (await navigator.gpu.requestAdapter()).requestDevice()
    try {
      const module = device.createShaderModule({ code })
      const pipeline = await device.createComputePipelineAsync({ layout: 'auto', compute: { module } })
      const size = 32 * 32 * 8
      const chart = device.createTexture({
        size: [1, 1], format: 'r8unorm', usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
      })
      device.queue.writeTexture({ texture: chart }, new Uint8Array([32]), {}, [1, 1])
      const buffer = device.createBuffer({ size, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC })
      const read = device.createBuffer({ size, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST })
      const group = device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0), entries: [
          { binding: 0, resource: { buffer } }, { binding: 1, resource: chart.createView() },
          { binding: 2, resource: device.createSampler({ minFilter: 'linear', magFilter: 'linear' }) },
        ],
      })
      const encoder = device.createCommandEncoder()
      const pass = encoder.beginComputePass()
      pass.setPipeline(pipeline)
      pass.setBindGroup(0, group)
      pass.dispatchWorkgroups(4, 4)
      pass.end()
      encoder.copyBufferToBuffer(buffer, 0, read, 0, size)
      device.queue.submit([encoder.finish()])
      await read.mapAsync(GPUMapMode.READ)
      return Array.from(new Float32Array(read.getMappedRange()))
    } finally {
      device.destroy()
    }
  }, shader)
  const sea = { direction: [.6, .8], phase: [2, 7], swell: 1.75 }
  const boat = buoyancy(settings)
  const state = { ...sea, windOffset: [19, -7], offshoreWindOffset: [-2, 3] }
  const mirror = { offset: [8, 6], blend: .375 }
  const depth = 32 / 255 * 16
  const t = (depth - 1) / 2
  const shallow = t * t * (3 - 2 * t)
  let raw = 0, grid = 0
  for (let i = 0; i < 1024; i++) {
    const x = i % 32 - 16, z = Math.floor(i / 32) - 16
    const coast = x >= -8 && x < 8 && z >= -8 && z < 8 ? shallow : 1
    const weight = coast * swellVisibility(Math.hypot(x, z), fade)
    const expected = boat(x, z, state, mirror).height * weight
    raw = Math.max(raw, Math.abs(heights[2 * i] - sample(x, z, sea, state.windOffset).height))
    grid = Math.max(grid, Math.abs(heights[2 * i + 1] - expected))
  }
  assert.ok(raw < 1e-5, 'Unexpected CPU/WGSL height difference: ' + raw)
  assert.ok(grid < 1e-5, 'Unexpected CPU/WGSL grid difference: ' + grid)
  console.log('Compared 1,024 raw heights and 1,024 displaced water vertices. Maximum errors:', raw, grid)
}

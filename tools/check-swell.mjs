import assert from 'node:assert/strict'
import { oceanWaves, swellSampler } from 'slop3.js/webgpu/ocean-waves'

/** Read the actual WGSL displacement back on a 32 by 32 grid with an oblique wind. */
export async function checkSwell(page) {
  const settings = { mainFrequency: .33, crossFrequency: .77, crossHeight: .31, crossDirection: [-.8, .6] }
  const sample = swellSampler(settings)
  const shader = oceanWaves(settings).phases + `
    @group(0) @binding(0) var<storage, read_write> heights: array<f32>;
    @compute @workgroup_size(8, 8) fn compute(@builtin(global_invocation_id) id: vec3u) {
      let p = vec2f(id.xy) - vec2f(16.);
      let h = seaHeading(p, vec2f(.6, .8), vec2f(19., -7.));
      heights[id.x + 32u * id.y] = 1.75 * seaCrest(seaPhases(h, vec2f(2., 7.)), vec2f(1.));
    }
  `
  const heights = await page.evaluate(async code => {
    const device = await (await navigator.gpu.requestAdapter()).requestDevice()
    try {
      const module = device.createShaderModule({ code })
      const pipeline = await device.createComputePipelineAsync({ layout: 'auto', compute: { module } })
      const size = 32 * 32 * 4
      const buffer = device.createBuffer({ size, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC })
      const read = device.createBuffer({ size, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST })
      const group = device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer } }],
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
  const errors = heights.map((h, i) => Math.abs(h - sample(i % 32 - 16, Math.floor(i / 32) - 16, sea, [19, -7]).height))
  const peak = Math.max(...errors)
  assert.ok(peak < 1e-5, 'Unexpected CPU/WGSL height difference: ' + peak)
  console.log('Compared', heights.length, 'wave heights. Maximum error:', peak)
}

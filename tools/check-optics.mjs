import assert from 'node:assert/strict'
import { analogFilmWgsl, tealOrangeWgsl, bleachBypassWgsl, nordicFilmWgsl } from 'slop3.js/webgpu/film-stock'
import { whiteBalanceWgsl, nightVisionWgsl, displayGradeWgsl } from 'slop3.js/webgpu/color-balance'
import { sharpenWgsl } from 'slop3.js/webgpu/sharpen'
import { filmGrainWgsl } from 'slop3.js/webgpu/film-grain'
import { lensShiftWgsl, vignetteWgsl } from 'slop3.js/webgpu/radial-lens'
import { lensDropsWgsl } from 'slop3.js/webgpu/lens-drops'
import { lensFrostWgsl } from 'slop3.js/webgpu/lens-frost'
import { solarDiscWgsl, skyGradientWgsl } from 'slop3.js/webgpu/solar-disc'
import { waterIndexWgsl, airWindowWgsl, waterTransmissionWgsl, lensRippleWgsl } from 'slop3.js/webgpu/refraction-window'
import { waterTravelWgsl, waterBodyWgsl, waterOpacityWgsl } from 'slop3.js/webgpu/water-absorption'
import { waterFresnelWgsl, waterGlintWgsl, glintTintWgsl } from 'slop3.js/webgpu/water-glint'
import { shoreFoamWgsl, fallStreakWgsl } from 'slop3.js/webgpu/shore-foam'

const fragments = [
  analogFilmWgsl, tealOrangeWgsl, bleachBypassWgsl, nordicFilmWgsl,
  whiteBalanceWgsl, nightVisionWgsl, displayGradeWgsl,
  sharpenWgsl,
  filmGrainWgsl,
  lensShiftWgsl, vignetteWgsl,
  lensDropsWgsl,
  lensFrostWgsl,
  solarDiscWgsl, skyGradientWgsl,
  waterIndexWgsl, airWindowWgsl, waterTransmissionWgsl, lensRippleWgsl,
  waterTravelWgsl, waterBodyWgsl, waterOpacityWgsl,
  waterFresnelWgsl, waterGlintWgsl, glintTintWgsl,
  shoreFoamWgsl, fallStreakWgsl,
]

const probes = [
  ['vec4f(analogFilm(vec3f(0.)), 1.)', [0.03223318, 0.02703612, 0.015, 1]],
  ['vec4f(tealOrange(vec3f(0.)), 1.)', [-0.00049209, 0.00524231, 0.00631751, 1]],
  ['vec4f(bleachBypass(vec3f(.5)), 1.)', [0.5, 0.5, 0.5, 1]],
  ['vec4f(nordicFilm(vec3f(1.)), 1.)', [0.8835, 0.9405, 1.0165, 1]],
  ['vec4f(whiteBalance(vec3f(0.), 1.), 1.)', [0, 0, 0, 1]],
  ['vec4f(dot(whiteBalance(vec3f(.5), .7), vec3f(.2126,.7152,.0722)))', [0.5, 0.5, 0.5, 0.5]],
  ['vec4f(nightVision(vec3f(1., .2, .1)), 1.)', [1, 0.2, 0.1, 1]],
  ['vec4f(nightVision(vec3f(.001)), 1.)', [0.000664, 0.000824, 0.001144, 1]],
  ['vec4f(displayGrade(vec3f(1.,0.,0.), 0., 1.), 1.)', [0.2126, 0.2126, 0.2126, 1]],
  ['vec4f(sharpen(vec3f(.4),vec3f(.4),vec3f(.4),vec3f(.4),vec3f(.4),5.3),1.)', [0.4, 0.4, 0.4, 1]],
  ['vec4f(sharpen(vec3f(.5),vec3f(0.),vec3f(1.),vec3f(0.),vec3f(1.),6.65),1.)', [0.5, 0.5, 0.5, 1]],
  ['vec4f(filmGrain(vec3f(.5), vec2f(0.), 0., .04), 1.)', [0.473, 0.473, 0.473, 1]],
  ['vec4f(filmGrain(vec3f(.4, .8, .6), vec2f(33., 71.), 7., 0.), 1.)', [0.4, 0.8, 0.6, 1]],
  ['vec4f(lensShift(vec2f(1.,.5), .012), 0., 1.)', [0.0015, 0, 0, 1]],
  ['vec4f(vignette(vec2f(.5), 1., .55))', [1, 1, 1, 1]],
  ['vec4f(vignette(vec2f(1.), 2.1, .55))', [0.45, 0.45, 0.45, 0.45]],
  ['vec4f(lensDrops(vec2f(.2,.15), 0., 0.), 1.)', [0, 0, 0, 1]],
  ['vec4f(wetRow())', [1, 1, 1, 1]],
  ['vec4f(lensFrost(vec2f(.5), 1., 1., .5, vec2f(1.), vec2f(1.)), 1.)', [0, 0, 0, 1]],
  ['vec4f(lensFrost(vec2f(1.), 2., 1., .5, vec2f(.5), vec2f(1., 0.)), 1.)', [0.006, -0.006, 1, 1]],
  ['vec4f(lensRipple(vec2f(0.), 0., 1.), 0., 1.)', [0, 0.0024, 0, 1]],
  ['vec4f(solarDisc(vec3f(0.,1.,0.),vec3f(0.,1.,0.),.025,.029,1.,1.),1.)', [5.4, 4.104, 2.43, 1]],
  ['vec4f(solarDisc(vec3f(0.,1.,0.),vec3f(0.,1.,0.),.025,.029,1.,0.),1.)', [0, 0, 0, 1]],
  ['vec4f(skyGradient(.25, vec3f(1.), vec3f(0.)), 1.)', [0.5, 0.5, 0.5, 1]],
  ['vec4f(waterIndex(0.), waterIndex(.8), waterIndex(1.6), 1.)', [1, 1.1665, 1.333, 1]],
  ['vec4f(airWindow(0., 1.333), airWindow(.5, 1.333), airWindow(1., 1.333), 1.)', [0, 0, 1, 1]],
  ['vec4f(waterTransmission(0.),waterTransmission(10.),waterTransmission(20.),1.)', [1, 0.36787944, 0.13533528, 1]],
  ['vec4f(waterTravel(0.,1.),waterTravel(4.5,0.),waterTravel(1.1,.5),1.)', [0.3, 10, 2, 1]],
  ['vec4f(waterBody(vec3f(.4,.5,.7),0.,0.,0.,1.),1.)', [0.4, 0.5, 0.7, 1]],
  ['vec4f(waterBody(vec3f(1.),1.,0.,5.,1.),1.)', [0.016, 0.072, 0.131, 1]],
  ['vec4f(waterOpacity(0.,0.,0.),waterOpacity(18.,0.,0.),waterOpacity(0.,0.,1.),1.)', [0.24, 1, 0.81, 1]],
  ['vec4f(waterFresnel(0.,1.), waterFresnel(1.,1.), waterFresnel(0.,-1.), 1.)', [1, 0.025, 0.35, 1]],
  ['vec4f(glintTint(1.) * waterGlint(1.,1.,1.), 1.)', [1.36, 1.07, 0.71, 1]],
  ['vec4f(glintTint(-1.) * waterGlint(1.,-1.,1.), 1.)', [0, 0, 0, 1]],
  ['vec4f(waterGlint(.8,0.,.5))', [0.2, 0.2, 0.2, 0.2]],
  ['vec4f(shoreFoam(vec2f(0.),0.,1.,1.,0.,.4))', [0.4, 0.4, 0.4, 0.4]],
  ['vec4f(shoreFoam(vec2f(0.),0.,10.,1.,0.,0.))', [0, 0, 0, 0]],
  ['vec4f(fallStreak(vec2f(0.),0.,0.),fallStreak(vec2f(.05995406,0.),0.,0.),0.,1.)', [0, 1, 0, 1]],
]

/** Check numeric behavior on the active device, including zero-strength and grazing-angle cases. */
export async function checkOptics(page) {
  const code = fragments.join('\n') + `
    @group(0) @binding(0) var<storage, read_write> result: array<vec4f>;
    fn wetRow() -> f32 {
      var wettest = 0.;
      for (var x = 0; x < 10; x++) {
        wettest = max(wettest, lensDrops(vec2f(f32(x) / 10., .15), 0., 1.).z);
      }
      return wettest;
    }
    @compute @workgroup_size(1) fn probe() {
      ${probes.map(([call], i) => 'result[' + i + '] = ' + call + ';').join('\n      ')}
    }`
  const values = await page.evaluate(async ({ code, size }) => {
    const device = await (await navigator.gpu.requestAdapter()).requestDevice()
    try {
      const module = device.createShaderModule({ code })
      const info = await module.getCompilationInfo()
      if (info.messages.length) throw new Error(info.messages.map(m => m.lineNum + ': ' + m.message).join('\n'))
      const pipeline = await device.createComputePipelineAsync({ layout: 'auto', compute: { module } })
      const buffer = device.createBuffer({ size, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC })
      const read = device.createBuffer({ size, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST })
      const group = device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer } }],
      })
      const encoder = device.createCommandEncoder()
      const pass = encoder.beginComputePass()
      pass.setPipeline(pipeline)
      pass.setBindGroup(0, group)
      pass.dispatchWorkgroups(1)
      pass.end()
      encoder.copyBufferToBuffer(buffer, 0, read, 0, size)
      device.queue.submit([encoder.finish()])
      await read.mapAsync(GPUMapMode.READ)
      return Array.from(new Float32Array(read.getMappedRange()))
    } finally {
      device.destroy()
    }
  }, { code, size: probes.length * 16 })
  for (const [i, [call, expected]] of probes.entries()) {
    const actual = values.slice(i * 4, i * 4 + 4)
    assert.equal(actual.length, expected.length)
    assert(actual.every((v, j) => Number.isFinite(v) && Math.abs(v - expected[j]) < .00001),
      call + ' expected ' + expected + ', got ' + actual)
  }
  console.log('Verified', probes.length, 'numeric WebGPU probes for color, lenses, sky and water.')
}

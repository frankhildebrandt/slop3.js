import assert from 'node:assert/strict'
import { heatHazeWgsl } from 'slop3.js/webgpu/heat-haze'
import { motionBlurWgsl } from 'slop3.js/webgpu/motion-blur'
import { depthOfFieldWgsl } from 'slop3.js/webgpu/depth-of-field'
import { scenes } from '../demo/gpu/effects/scenes.ts'

/** Verify that independently selected fragments share a namespace and both lens modes compile. */
export async function checkEffects(page) {
  const modules = ['meadow', 'caldera', 'district', 'atrium', 'velocity',
    'solstice', 'regatta', 'geode', 'terraces', 'porcelain', 'vinyl', 'jetstream', 'tidepool']
    .flatMap(id => scenes[id].dials.map(dial => dial.module))
    .filter(name => name && !name.includes('/'))
  assert.equal(modules.length, 46)
  const examples = await Promise.all(modules.map(id => import('../examples/webgpu-' + id + '.ts')))
  const fragments = examples.flatMap(entry => Object.values(entry).flat()).filter(code => typeof code === 'string')
  const shader = [...new Set(fragments)].join('\n') + `
    fn optics(scene: texture_2d<f32>, linearSampler: sampler, z: texture_depth_2d, at: vec2f,
        range: vec2f, reprojection: mat4x4f, shutter: f32, clock: f32) -> vec3f {
      let size = vec2f(textureDimensions(scene));
      let d = textureLoad(z, vec2i(at * size), 0);
      var p = at;
      ${heatHazeWgsl('inline')}
      var color = textureSampleLevel(scene, linearSampler, p, 0.).rgb;
      ${motionBlurWgsl('inline')}
      ${depthOfFieldWgsl('subtle', 'inline')}
      return color;
    }
  `
  const problems = await page.evaluate(async code => {
    const device = await (await navigator.gpu.requestAdapter()).requestDevice()
    try {
      const info = await device.createShaderModule({ code }).getCompilationInfo()
      return info.messages.map(item => item.lineNum + ' ' + item.message)
    } finally {
      device.destroy()
    }
  }, shader)
  assert.deepEqual(problems, [])
  console.log('Compiled', modules.length, 'examples together with the inline lens stages.')
}

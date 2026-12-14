import { crystalLight } from '../../../../examples/lighting-voxel-field.js'
import { lamps } from '../../../../examples/webgpu-point-lights.js'
import { bounced } from '../../../../examples/webgpu-light-volume.js'
import { contact } from '../../../../examples/webgpu-shadow-filter.js'
import { field } from '../field-texture.js'
import type { Stage } from '../stage.js'

export function lighting(stage: Stage) {
  const light = field(stage, 32, 'rgba8unorm', 32)
  const buffer = stage.buffer(7 * 16)
  const values = new Float32Array(28)
  const compare = stage.device.createSampler({ compare: 'less-equal', minFilter: 'linear', magFilter: 'linear' })
  let reach = -1
  stage.prepare = frame => {
    const radius = Math.round(5 + 24 * frame[8])
    if (reach !== radius) light.update(crystalLight(32, reach = radius))
    const t = frame[2], power = frame[9] * 14
    values.set([
      -3.6, 2.4 + .71 * Math.sin(t), 2., 9, power, .064 * power, .72 * power, .56,
      3.8, 3.4, 1.8 + 1.4 * Math.cos(t), 10, .019 * power, .68 * power, power, .68,
      -.9, 5.5, -2.3, 11, 1.45 * power, .59 * power, .18 * power, .8,
      .5 * Math.sin(t), 2., 1.9, power * .43,
    ])
    stage.device.queue.writeBuffer(buffer, 0, values)
  }
  return (shadow: GPUTextureView) => [{ buffer }, light.view, stage.linear, shadow, compare]
}

export const radiance = [...lamps, ...bounced, ...contact, /* wgsl */ `
  @group(0) @binding(2) var fieldMap: texture_3d<f32>;
  @group(0) @binding(3) var linear: sampler;
  @group(0) @binding(4) var shadow: texture_depth_2d;
  @group(0) @binding(5) var compare: sampler_comparison;

  fn illuminate(p: vec3f, normal: vec3f) -> vec3f {
    let a = facets(p, normal);
    let b = indirect(p, a.a, u.knobs.z, fieldMap, linear);
    let pos = lightSpace(p) * vec3f(.5,.5,1.) + vec3f(.5,.5,0.);
    let shade = occlusion(pos, u.knobs.w, shadow, compare);
    let key = max(0., dot(normal, normalize(vec3f(-.93,.96,-.41))));
    return (.04 + a.rgb * b.a + vec3f(.84,.54,1.4) * key) * shade + b.rgb + vec3f(.008,.006,.035);
  }
`].join('\n')

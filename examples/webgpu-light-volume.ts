import { lightVolumeWgsl } from 'slop3.js/webgpu/light-volume'

export const bounced = [lightVolumeWgsl, /* wgsl */ `
  fn indirect(p: vec3f, coverage: f32, power: f32, field: texture_3d<f32>, linear: sampler) -> vec4f {
    let size = vec3f(textureDimensions(field));
    let cell = (p / 16. + vec3f(.5, .1, .5)) * size;
    return volumeLight(cell, size, .16, coverage, .8, 0., power * 4., field, linear);
  }
`]

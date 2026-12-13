import { motionBlurWgsl } from 'slop3.js/webgpu/motion-blur'

export const streaks = [motionBlurWgsl(), /* wgsl */ `
  fn shutter(uv: vec2f, point: vec2f, image: texture_2d<f32>,
      linear: sampler, z: f32, motion: mat4x4f,
      fraction: f32) -> vec3f {
    let center = textureSampleLevel(image, linear, point, 0.).rgb;
    return motionBlur(image, linear, uv, point, z,
      motion, fraction, center);
  }
`]

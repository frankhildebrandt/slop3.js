import { temporalWgsl } from 'slop3.js/webgpu/temporal-resolve'

export const resolve = [temporalWgsl, /* wgsl */ `
  fn accumulate(uv: vec2f, image: texture_2d<f32>,
      previous: texture_2d<f32>, linear: sampler, z: f32,
      reprojection: mat4x4f, reset: bool) -> vec3f {
    return temporal(image, previous, linear, uv, z,
      reprojection, select(1., 0., reset));
  }
`]

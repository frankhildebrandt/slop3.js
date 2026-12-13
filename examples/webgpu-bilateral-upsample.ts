import { combineLightWgsl } from 'slop3.js/webgpu/bilateral-upsample'

export const reconstruction = [combineLightWgsl, /* wgsl */ `
  fn restore(uv: vec2f, image: texture_2d<f32>,
      lighting: texture_2d<f32>, depth: texture_depth_2d) -> vec3f {
    return combineLight(image, lighting, depth, uv, vec2f(.1, 100.));
  }
`]

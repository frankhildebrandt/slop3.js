import { adaptWgsl } from 'slop3.js/webgpu/auto-exposure'

export const meter = [adaptWgsl, /* wgsl */ `
  fn measure(image: texture_2d<f32>, old: texture_2d<f32>,
      dt: f32, reset: bool) -> f32 {
    let previous = textureLoad(old, vec2i(0), 0).r;
    return adapt(image, previous, dt, select(1., 0., reset));
  }
`]

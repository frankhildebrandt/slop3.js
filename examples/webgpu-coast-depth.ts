import { coastDepthWgsl } from 'slop3.js/webgpu/coast-depth'

export const shallows = [coastDepthWgsl(12), /* wgsl */ `
  fn reef(p: vec2f, chart: texture_2d<f32>, linear: sampler) -> f32 {
    return waterColumn(p, -12., vec2f(-32.), vec2f(64.), vec2f(1.), 1., chart, linear);
  }
`]

import { heatHazeWgsl } from 'slop3.js/webgpu/heat-haze'

export const shimmer = [heatHazeWgsl(), /* wgsl */ `
  fn refractHeat(uv: vec2f, image: texture_2d<f32>,
      linear: sampler, depth: texture_depth_2d,
      time: f32, strength: f32) -> vec2f {
    let hot = heatHaze(image, linear, depth, uv, time);
    return mix(uv, hot, strength);
  }
`]

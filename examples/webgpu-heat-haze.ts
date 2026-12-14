import { heatHazeWgsl } from 'slop3.js/webgpu/heat-haze'

/** Use a scale of 1 for HDR or the divisor used when storing radiance in a normalized texture. */
export const shimmer = [heatHazeWgsl(), /* wgsl */ `
  fn refractHeat(uv: vec2f, image: texture_2d<f32>,
      linear: sampler, depth: texture_depth_2d,
      time: f32, strength: f32, radianceScale: f32) -> vec2f {
    let hot = heatHazeScaled(image, linear, depth, uv, time, radianceScale);
    return mix(uv, hot, strength);
  }
`]

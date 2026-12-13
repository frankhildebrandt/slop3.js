import { weatherCoatWgsl } from 'slop3.js/webgpu/surface-weather'

export const coat = [weatherCoatWgsl({
  grid: 64, waterline: -1,
}), /* wgsl */ `
  fn wetFloor(p: vec3f, seconds: f32, rain: f32,
      roofs: texture_2d<f32>) -> vec4f {
    return weatherCoat(p, vec3f(0., 1., 0.), vec2f(0.),
      1., seconds, rain, rain, 0., vec2f(-32.), roofs);
  }
`]

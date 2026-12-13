import { groundMistWgsl } from 'slop3.js/webgpu/ground-mist'

export const mist = [groundMistWgsl({
  grid: 40, ceiling: 80, waterline: -1,
}), /* wgsl */ `
  fn fogBank(rgb: vec3f, eye: vec3f, end: vec3f, px: vec2f,
      floorMap: texture_2d<f32>, noise: texture_2d<f32>,
      linear: sampler, depth: texture_depth_2d,
      wind: vec2f, density: f32) -> vec3f {
    return travelMist(vec4f(rgb, 1.), eye, end, px, floorMap,
      noise, linear, vec2f(-20.), wind, vec3f(.16, .4, .58),
      density, 6., 12., 1., vec3f(0., 1., 0.),
      vec3f(0.), 0., depth, mat4x4f(), 0.).rgb;
  }
`]

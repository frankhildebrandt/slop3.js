import { terrainVisibilityWgsl } from 'slop3.js/webgpu/terrain-shadows'

export const reliefShadow = [terrainVisibilityWgsl(-16), /* wgsl */ `
  fn sunlight(p: vec3f, sun: vec3f, map: texture_2d<f32>,
      linear: sampler) -> f32 {
    return terrainVisibility(p, sun, .94, 220.,
      vec2f(-256.), vec2f(512.), 2., map, linear);
  }
`]

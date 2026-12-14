import { shadowFilterWgsl } from 'slop3.js/webgpu/shadow-filter'

export const contact = [shadowFilterWgsl, /* wgsl */ `
  fn occlusion(projected: vec3f, strength: f32, map: texture_depth_2d,
      compare: sampler_comparison) -> f32 {
    let stepSize = .85 / vec2f(textureDimensions(map));
    return shadowVisibility(projected, strength, -.002, stepSize, map, compare);
  }
`]

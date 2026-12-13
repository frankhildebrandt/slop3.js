import { parallaxWgsl } from 'slop3.js/webgpu/parallax'

export const stoneTile = { size: 512, tile: 384, gutter: 64 }

export const relief = [parallaxWgsl(stoneTile), /* wgsl */ `
  fn paving(uv: vec2f, position: vec3f, normal: vec3f, depth: f32,
      atlas: texture_2d<f32>, linear: sampler) -> vec2f {
    // Remap a repeating tile to the padded interior.
    let coords = .125 + fract(uv) * .75;
    let shifted = blockRelief(coords, position, normal, depth, atlas, linear);
    return mix(coords, shifted, depth);
  }
`]

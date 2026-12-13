import { sunLensWgsl } from 'slop3.js/webgpu/sun-shafts'

// Read the previous pass, where depth 1.0 marks open sky.
export const sunlight = [sunLensWgsl({ shafts: true, flare: true }), /* wgsl */ `
  fn scatter(color: texture_2d<f32>, depth: texture_depth_2d,
      uv: vec2f, sunUV: vec2f, power: f32) -> vec3f {
    let light = vec3f(1., .68, .37) * power;
    return sunLens(color, depth, uv, sunUV, light);
  }
`]

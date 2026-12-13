import { surfaceLightWgsl } from 'slop3.js/webgpu/screen-light'

export const lighting = [surfaceLightWgsl({
  samples: 16, occlusion: true, bounce: 'strong', contacts: true,
}), /* wgsl */ `
  fn gather(uv: vec2f, image: texture_2d<f32>,
      depth: texture_depth_2d, inv: mat4x4f,
      projection: mat4x4f) -> vec4f {
    return surfaceLight(image, depth, uv, inv, projection,
      normalize(vec3f(-.6, .72, .35)), 1.);
  }
`]

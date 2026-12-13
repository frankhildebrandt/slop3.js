import { sunMistWgsl } from 'slop3.js/webgpu/volumetric-light'

export const beams = [sunMistWgsl, /* wgsl */ `
  fn scatter(view: vec3f, eye: mat4x4f, px: vec2f,
      shadow: texture_depth_2d, lightSpace: mat4x4f,
      power: f32) -> vec3f {
    return sunMist(view, eye, vec3f(.55, .78, 1.) * power,
      normalize(vec3f(.23, .16, -1.)), .046, px,
      shadow, lightSpace, 1.);
  }
`]

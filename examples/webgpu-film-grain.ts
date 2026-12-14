import { filmGrainWgsl } from 'slop3.js/webgpu/film-grain'

export const grain = [filmGrainWgsl, /* wgsl */ `
  fn paper(rgb: vec3f, pixel: vec2f, clock: f32, strength: f32) -> vec3f {
    return saturate(filmGrain(rgb, pixel, clock, strength * .16));
  }
`]

import { lensFrostWgsl } from 'slop3.js/webgpu/lens-frost'

export const frost = [lensFrostWgsl, /* wgsl */ `
  fn freeze(uv: vec2f, aspect: f32, cold: f32, noise: vec3f, jitter: vec2f) -> vec3f {
    let ice = lensFrost(uv, aspect, cold, noise.x, noise.yz, jitter);
    return vec3f(clamp(uv + ice.xy, vec2f(0.), vec2f(1.)), ice.z);
  }
`]

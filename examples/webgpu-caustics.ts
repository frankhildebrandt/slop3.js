import { causticsWgsl } from 'slop3.js/webgpu/caustics'

export const caustics = [causticsWgsl({ fadeEnd: 18 }), /* wgsl */ `
  fn poolLight(color: vec3f, position: vec3f, normal: vec3f,
      strength: f32, seconds: f32) -> vec3f {
    let sun = normalize(vec3f(.45, 1., .18));
    return underwaterLight(color, position, normal.y, 8.,
      strength, 1., sun, seconds);
  }
`]

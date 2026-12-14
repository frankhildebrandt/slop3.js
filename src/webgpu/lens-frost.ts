export const lensFrostWgsl = /* wgsl */ `
  fn lensFrost(uv: vec2f, aspect: f32, cold: f32, cloud: f32, crystals: vec2f, jitter: vec2f) -> vec3f {
    let edge = length((uv - .5) * vec2f(aspect, 1.)) * 1.25 + (cloud - .5) * .35;
    let ice = saturate(smoothstep(.35, .95, edge) * cold * 1.6 - (1. - mix(crystals.x, crystals.y, .4)) * .5);
    return vec3f((jitter - .5) * .012 * ice, ice);
  }
`

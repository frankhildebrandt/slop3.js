export const waterIndexWgsl = /* wgsl */ `
  fn waterIndex(depth: f32) -> f32 {
    return mix(1., 1.333, smoothstep(0., 1.6, depth));
  }
`

export const airWindowWgsl = /* wgsl */ `
  fn airWindow(facing: f32, ior: f32) -> f32 {
    let critical = sqrt(max(1. - pow(ior, -2.), 0.));
    return smoothstep(critical, critical + .14, facing);
  }
`

export const waterTransmissionWgsl = /* wgsl */ `
  fn waterTransmission(travel: f32) -> f32 {
    return exp(travel * -.10);
  }
`

export const lensRippleWgsl = /* wgsl */ `
  fn lensRipple(uv: vec2f, time: f32, immersion: f32) -> vec2f {
    return vec2f(sin(uv.y * 26. + time * 1.7), cos(uv.x * 21. + time * 1.3)) * .0024 * immersion;
  }
`

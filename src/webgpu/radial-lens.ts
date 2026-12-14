export const lensShiftWgsl = /* wgsl */ `
  fn lensShift(uv: vec2f, amount: f32) -> vec2f {
    let edge = uv - .5;
    return edge * amount * dot(edge, edge);
  }
`

export const vignetteWgsl = /* wgsl */ `
  fn vignette(uv: vec2f, aspect: f32, amount: f32) -> f32 {
    let edge = (uv - .5) * vec2f(aspect, 1.);
    return 1. - smoothstep(.35, 1.05, length(edge)) * amount;
  }
`

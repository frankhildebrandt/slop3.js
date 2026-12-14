export const waterFresnelWgsl = /* wgsl */ `
  fn waterFresnel(facing: f32, eyeHeight: f32) -> f32 {
    return (pow(1. - facing, 5.) * .975 + .025) * select(.35, 1., eyeHeight > 0.);
  }
`

export const waterGlintWgsl = /* wgsl */ `
  fn waterGlint(lobe: f32, sunHeight: f32, visible: f32) -> f32 {
    return lobe * smoothstep(-.027, .027, sunHeight) * visible;
  }
`

export const glintTintWgsl = /* wgsl */ `
  fn glintTint(sunHeight: f32) -> vec3f {
    return mix(vec3f(1.72, .57, .18), vec3f(1.36, 1.07, .71), smoothstep(.015, .43, sunHeight));
  }
`

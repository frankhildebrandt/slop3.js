export const waterTravelWgsl = /* wgsl */ `
  fn waterTravel(column: f32, facing: f32) -> f32 {
    return max(column - .1, .3) / max(facing, .44);
  }
`

export const waterBodyWgsl = /* wgsl */ `
  fn waterBody(shallow: vec3f, ocean: f32, storm: f32, travel: f32, daylight: f32) -> vec3f {
    let absorption = 1. - exp(travel * -.18) * (1. - ocean);
    let deep = mix(vec3f(.022, .105, .14), vec3f(.016, .072, .131), ocean);
    let body = mix(shallow, deep, absorption) * mix(.40, 1., daylight);
    return mix(body, body * vec3f(.52, .65, .84), storm);
  }
`

export const waterOpacityWgsl = /* wgsl */ `
  fn waterOpacity(travel: f32, fresnel: f32, foam: f32) -> f32 {
    let bottom = exp(travel * -.2) * .76 * (1. - smoothstep(4., 16., travel));
    return max(1. - bottom * (1. - fresnel), foam * .81);
  }
`

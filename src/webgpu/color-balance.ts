export const whiteBalanceWgsl = /* wgsl */ `
  fn whiteBalance(rgb: vec3f, warmth: f32) -> vec3f {
    let weights = vec3f(.2126, .7152, .0722);
    let shifted = rgb * (vec3f(.14, .015, -.16) * warmth + 1.);
    return shifted * dot(rgb, weights) / max(dot(shifted, weights), .0001);
  }
`

export const nightVisionWgsl = /* wgsl */ `
  fn nightVision(rgb: vec3f) -> vec3f {
    let rods = vec3f(.58, .78, 1.18) * dot(rgb, vec3f(.06, .48, .46));
    let luma = dot(rgb, vec3f(.2126, .7152, .0722));
    return mix(rgb, rods, (1. - smoothstep(.004, .09, luma)) * .8);
  }
`

export const displayGradeWgsl = /* wgsl */ `
  fn displayGrade(rgb: vec3f, saturation: f32, contrast: f32) -> vec3f {
    let color = saturate(rgb);
    let luma = dot(color, vec3f(.2126, .7152, .0722));
    let adjusted = max(mix(vec3f(luma), color, saturation), vec3f(0.));
    return saturate((adjusted - .46) * contrast + .46);
  }
`

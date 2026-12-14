import { whiteBalanceWgsl, nightVisionWgsl, displayGradeWgsl } from 'slop3.js/webgpu/color-balance'

export const balance = [whiteBalanceWgsl, nightVisionWgsl, displayGradeWgsl, /* wgsl */ `
  fn adaptEye(linear: vec3f, warmth: f32) -> vec3f {
    let adjusted = whiteBalance(linear, warmth * 2. - 1.);
    return nightVision(adjusted);
  }
  fn contrastPrint(rgb: vec3f) -> vec3f {
    return displayGrade(rgb, 1.12, 1.06);
  }
`]

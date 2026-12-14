import {
  waterIndexWgsl, airWindowWgsl, waterTransmissionWgsl, lensRippleWgsl,
} from 'slop3.js/webgpu/refraction-window'

export const windowLight = [waterIndexWgsl, airWindowWgsl, waterTransmissionWgsl, lensRippleWgsl, /* wgsl */ `
  fn throughWater(uv: vec2f, time: f32, depth: f32, facing: f32) -> vec3f {
    let index = waterIndex(depth);
    let path = depth / max(.05, facing);
    let light = airWindow(facing, index) * waterTransmission(path);
    let shift = lensRipple(uv, time, saturate(depth));
    return vec3f(shift, light);
  }
`]

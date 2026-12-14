import { recolorWgsl } from 'slop3.js/webgpu/color-remap'

export const lacquer = [recolorWgsl, /* wgsl */ `
  fn glaze(shade: vec3f, amount: f32) -> vec3f {
    let teal = vec3f(.13, .74, .82);
    let ivory = vec3f(1., .92, .78);
    let pigment = mix(teal, ivory, amount);
    return recolor(shade, pigment * vec3f(1.35, 1., .95), pigment);
  }
`]

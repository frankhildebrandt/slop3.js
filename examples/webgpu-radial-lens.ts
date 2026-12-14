import { lensShiftWgsl, vignetteWgsl } from 'slop3.js/webgpu/radial-lens'

export const glass = [lensShiftWgsl, vignetteWgsl, /* wgsl */ `
  fn fringe(tex: texture_2d<f32>, linear: sampler, uv: vec2f, strength: f32) -> vec3f {
    let shift = lensShift(uv, strength * .084);
    let red = textureSampleLevel(tex, linear, uv + shift, 0.).r;
    let green = textureSampleLevel(tex, linear, uv, 0.).g;
    let blue = textureSampleLevel(tex, linear, uv - shift, 0.).b;
    let size = vec2f(textureDimensions(tex));
    return vec3f(red, green, blue) * vignette(uv, size.x / size.y, strength * .88);
  }
`]

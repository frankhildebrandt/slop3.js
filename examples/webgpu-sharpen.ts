import { sharpenWgsl } from 'slop3.js/webgpu/sharpen'

export const detail = [sharpenWgsl, /* wgsl */ `
  fn detailSample(tex: texture_2d<f32>, pixel: vec2i) -> vec3f {
    let end = vec2i(textureDimensions(tex)) - 1;
    return textureLoad(tex, clamp(pixel, vec2i(0), end), 0).rgb;
  }
  fn sharpenPrint(tex: texture_2d<f32>, p: vec2i, amount: f32) -> vec3f {
    let x = vec2i(1, 0);
    let y = vec2i(0, 1);
    let center = detailSample(tex, p);
    let sharp = sharpen(center, detailSample(tex, p - y), detailSample(tex, p + y),
      detailSample(tex, p + x), detailSample(tex, p - x), mix(7., 4.18, amount));
    return mix(center, sharp, amount);
  }
`]

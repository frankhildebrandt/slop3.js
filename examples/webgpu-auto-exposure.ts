import { adaptWgsl } from 'slop3.js/webgpu/auto-exposure'

/** Use scales of 1 with float targets, or 8 and 2 for encoded scene and exposure textures. */
export const meter = [adaptWgsl, /* wgsl */ `
  fn measure(image: texture_2d<f32>, old: texture_2d<f32>,
      dt: f32, reset: bool, radianceScale: f32, exposureScale: f32) -> f32 {
    let previous = textureLoad(old, vec2i(0), 0).r * exposureScale;
    return adaptScaled(image, previous, dt, select(1., 0., reset), radianceScale) / exposureScale;
  }
`]

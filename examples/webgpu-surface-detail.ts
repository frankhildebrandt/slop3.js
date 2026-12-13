import { surfaceGrainWgsl } from 'slop3.js/webgpu/surface-detail'

export const grain = [surfaceGrainWgsl({
  columns: 2, tile: 120, gutter: 4, slots: 2, padding: 1 / 16,
}), /* wgsl */ `
  fn plaster(uv: vec2f, detail: texture_2d<f32>,
      linear: sampler) -> vec4f {
    let coords = vec2f(.015625, .515625) + fract(uv) * .46875;
    return surfaceGrain(coords, 128., .64, detail, linear);
  }
`]

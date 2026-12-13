import { tileTintWgsl, atlasTilesWgsl } from 'slop3.js/webgpu/atlas-tiles'

export const mosaic = [tileTintWgsl, atlasTilesWgsl({
  columns: 2, tile: 120, gutter: 4,
}), /* wgsl */ `
  fn mosaicTile(uv: vec2f, slot: f32, amount: f32,
      atlas: texture_2d<f32>, linear: sampler,
      palette: texture_2d<f32>) -> vec3f {
    return overviewBlock(vec3f(.53, .35, .22), uv, slot,
      1., amount, false, atlas, linear, 1., palette).rgb;
  }
`]

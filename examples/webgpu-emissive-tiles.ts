import { emissiveTilesWgsl } from 'slop3.js/webgpu/emissive-tiles'

export const magma = [emissiveTilesWgsl({
  flow: [0, 0, .5], flicker: [.5, .5, .5],
}), /* wgsl */ `
  fn lavaLight(uv: vec2f, seconds: f32) -> vec3f {
    let tile = .01 + .48 * fract(uv);
    return blockGlow(tile, seconds, 1.);
  }
`]

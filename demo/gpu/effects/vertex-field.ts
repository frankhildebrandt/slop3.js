import { field } from './field-texture.js'
import type { Inputs } from './stage.js'

/** Store one float4 per triangle corner so both backends can fetch the same mesh by vertex ID. */
export function vertexField<R>(stage: Inputs<R>, data: number[], instances = 1) {
  const vertices = data.length / 4
  const size = Math.ceil(Math.sqrt(vertices))
  const values = new Float32Array(size * size * 4)
  values.set(data)
  const view = field(stage, size, 'rgba32float').update(values)
  return { view, mesh: { vertices, instances } }
}

export const vertexFetch = /* wgsl */ `
  @group(0) @binding(1) var corners: texture_2d<f32>;

  fn corner(i: u32) -> vec4f {
    let side = textureDimensions(corners, 0).x;
    return textureLoad(corners, vec2i(vec2u(i % side, i / side)), 0);
  }
`

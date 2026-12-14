import { level } from './field-layout.js'

/** Use a negative depth to request chart sampling. Positive depths are measured at the vertex. */
export function coastDepthWgsl(maxDepth: number) {
  if (!(maxDepth > 0)) throw new RangeError('Expected a positive depth.')
  const limit = level(maxDepth)
  return /* wgsl */ `
  fn waterColumn(p: vec2f, depth: f32, origin: vec2f, size: vec2f, scale: vec2f, useCoast: f32,
      chart: texture_2d<f32>, chartSampler: sampler) -> f32 {
    let uv = (p - origin) / size;
    if (depth < 0. && useCoast > .5 && all(uv >= vec2f(0.)) && all(uv < vec2f(1.))) {
      let texels = vec2f(textureDimensions(chart, 0));
      let coord = (uv * scale * (texels - 1.) + .5) / texels;
      return textureSampleLevel(chart, chartSampler, coord, 0.).r * ${limit};
    }
    return min(abs(depth), ${limit});
  }
`
}

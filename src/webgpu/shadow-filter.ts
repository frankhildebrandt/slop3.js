/** Four comparison taps around a Y-up projected coordinate. Outside the map, return full visibility. */
export const shadowFilterWgsl = /* wgsl */ `
  fn shadowVisibility(projected: vec3f, strength: f32, bias: f32, stepSize: vec2f,
      shadowMap: texture_depth_2d, shadowSampler: sampler_comparison) -> f32 {
    let offset = abs(projected - vec3f(.5));
    if (max(max(offset.x, offset.y), offset.z) > .5 || strength <= 0.) { return 1.; }
    let uv = vec2f(projected.x, 1. - projected.y);
    let depth = projected.z + bias;
    let taps = textureSampleCompareLevel(shadowMap, shadowSampler, uv - stepSize, depth)
             + textureSampleCompareLevel(shadowMap, shadowSampler, uv + stepSize * vec2f(1., -1.), depth)
             + textureSampleCompareLevel(shadowMap, shadowSampler, uv + stepSize * vec2f(-1., 1.), depth)
             + textureSampleCompareLevel(shadowMap, shadowSampler, uv + stepSize, depth);
    return mix(1., taps * .25, strength);
  }
`

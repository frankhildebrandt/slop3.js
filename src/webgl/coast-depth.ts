/** Sample a normalized red depth chart at texel centers in either shader stage. */
export const coastDepthGlsl = /* glsl */ `
  bool s3OnChart(vec2 uv) {
    return all(greaterThanEqual(uv, vec2(0.0))) && all(lessThan(uv, vec2(1.0)));
  }

  float s3CoastDepth(highp sampler2D chart, vec2 uv, vec2 scale, float maxDepth) {
    vec2 texels = vec2(textureSize(chart, 0));
    vec2 sampleUV = (uv * scale * (texels - 1.0) + 0.5) / texels;
    return texture(chart, sampleUV).r * maxDepth;
  }
`

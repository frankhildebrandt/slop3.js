import { coastDepthGlsl } from 'slop3.js/webgl/coast-depth'

export const chartDepth = [coastDepthGlsl, /* glsl */ `
  float lagoonDepth(highp sampler2D chart, vec2 uv, float limit) {
    if (!s3OnChart(uv)) return limit;
    return s3CoastDepth(chart, uv, vec2(1.), limit);
  }
`]

import { meteringGlsl, adaptationGlsl } from 'slop3.js/webgl/auto-exposure'

export const exposure = [meteringGlsl, adaptationGlsl, /* glsl */ `
  float spotExposure(highp sampler2D image, vec2 center, float reference, float previous, float elapsed) {
    vec2 meter = vec2(0.);
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec2 point = center + vec2(x, y) * .16;
      meter += s3Meter(textureLod(image, point, 0.).rgb, point);
    }
    float target = s3Exposure(meter, reference, .62, vec2(.45, 1.8));
    return s3Adapt(previous, target, elapsed, vec2(.9, 2.6));
  }
`]

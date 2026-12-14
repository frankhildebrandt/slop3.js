import { lensHashGlsl, lensFrostGlsl } from 'slop3.js/webgl/lens-frost'

export const frost = [lensHashGlsl, lensFrostGlsl, /* glsl */ `
  vec3 windowIce(vec2 uv, float aspect, float amount) {
    float coverage = s3Frost(uv, aspect, amount);
    vec2 noise = vec2(s3LensNoise(uv * 120.), s3LensNoise(uv * 120. + 7.7));
    return vec3((noise - .5) * .012 * coverage, coverage);
  }
`]

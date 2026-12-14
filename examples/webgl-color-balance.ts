import { whiteBalanceGlsl, scotopicGlsl, displayGradeGlsl } from 'slop3.js/webgl/color-balance'

export const balance = [whiteBalanceGlsl, scotopicGlsl, displayGradeGlsl, /* glsl */ `
  vec3 printColor(vec3 linearColor, float temperature) {
    vec3 balanced = s3WhiteBalance(linearColor, temperature);
    vec3 lit = s3Scotopic(balanced, .2);
    vec3 display = pow(clamp(lit, 0., 1.), vec3(1. / 2.2));
    return s3DisplayGrade(display, 1.12, 1.04);
  }
`]

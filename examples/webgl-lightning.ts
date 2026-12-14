import { skyNoiseGlsl, lightningGlsl, sheetGlowGlsl } from 'slop3.js/webgl/lightning'

export const storm = [skyNoiseGlsl, lightningGlsl, sheetGlowGlsl, /* glsl */ `
  vec3 stormLight(vec3 ray, vec2 heading, float power, float cover) {
    float bolt = s3Bolt(ray, heading, 1.);
    vec3 glow = s3SheetGlow(ray, heading, .22, power, cover);
    return vec3(.76, .84, 1.) * bolt * power + glow;
  }
`]

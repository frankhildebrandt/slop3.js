import { skyNoiseGlsl, moonGlsl } from 'slop3.js/webgl/moon'

export const moonlight = [skyNoiseGlsl, moonGlsl, /* glsl */ `
  vec3 lunarDisc(vec3 ray, vec3 moon, float phase) {
    return s3Moon(ray, moon, phase, .07, 0., 1., 2.);
  }
`]

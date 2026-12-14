import { windFoamGlsl } from 'slop3.js/webgl/wind-foam'

export const foam = [windFoamGlsl, /* glsl */ `
  float breakers(vec2 point, float crest, float foam, float seconds) {
    float white = s3WindFoam(point, crest, 1.8, .25, foam, .6, seconds, 1.);
    return clamp(white, 0., 1.);
  }
`]

import { skyNoiseGlsl, auroraGlsl } from 'slop3.js/webgl/aurora'

export const curtains = [skyNoiseGlsl, auroraGlsl, /* glsl */ `
  vec3 polarLights(vec3 ray, float seconds, float violet) {
    vec2 heading = normalize(vec2(-.2, 1.));
    return s3Aurora(ray, heading, violet, seconds, .63, 2.);
  }
`]

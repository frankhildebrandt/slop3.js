import { skyNoiseGlsl, starfieldGlsl } from 'slop3.js/webgl/starfield'

export const starlight = [skyNoiseGlsl, starfieldGlsl, /* glsl */ `
  vec3 nightStars(vec2 point, float height, float brightness) {
    return s3Starfield(point, height, brightness, 2.0);
  }
`]

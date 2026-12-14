import { skyNoiseGlsl } from 'slop3.js/webgl/sky-noise'

export const turbulence = [skyNoiseGlsl, /* glsl */ `
  float billows(vec2 point, float seconds, float wind) {
    vec2 drift = point + vec2(.12, .03) * seconds;
    float curl = s3Noise(point * 1.7 - seconds * .08);
    return s3CloudShape(drift + wind * curl, 2.);
  }
`]

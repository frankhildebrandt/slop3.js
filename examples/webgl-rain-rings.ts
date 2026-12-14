import { rainRingsGlsl } from 'slop3.js/webgl/rain-rings'

export const rain = [rainRingsGlsl, /* glsl */ `
  vec2 rainSlope(vec2 slope, vec2 position, float amount, float seconds) {
    return s3RainSlope(slope, position, amount, seconds, 2.);
  }
`]

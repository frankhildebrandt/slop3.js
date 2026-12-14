import { shoreFoamGlsl, fallStreakGlsl } from 'slop3.js/webgl/shore-foam'

export const foamBand = [shoreFoamGlsl, fallStreakGlsl, /* glsl */ `
  float surf(vec2 drift, float seconds, float depth, float flow) {
    return s3ShoreFoam(drift, seconds, depth, 0., flow, 1., 0.);
  }

  float cascade(vec2 drift, float height, float seconds) {
    return s3FallStreak(drift, height, seconds);
  }
`]

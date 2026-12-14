import { anamorphicStreakGlsl } from 'slop3.js/webgl/anamorphic-streak'

export const streaks = [anamorphicStreakGlsl, /* glsl */ `
  vec3 streak(sampler2D bright, vec2 uv, float reach) {
    return s3Streak(bright, uv, vec2(reach / 12., 0.));
  }
`]

import { temporalResolveGlsl } from 'slop3.js/webgl/temporal-resolve'

export const resolve = [temporalResolveGlsl, /* glsl */ `
  vec3 stabilize(highp sampler2D image, highp sampler2D previous, vec2 uv, vec2 oldUv, float valid) {
    return s3TemporalResolve(image, previous, uv, oldUv, vec2(textureSize(image, 0)), valid);
  }
`]

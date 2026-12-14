import { planarReflectionGlsl } from 'slop3.js/webgl/planar-reflection'

export const mirror = [planarReflectionGlsl, /* glsl */ `
  vec3 reefMirror(highp sampler2D reef, vec2 uv, vec2 slope, float facing, float chop) {
    vec3 haze = vec3(.007, .045, .11);
    return s3PlanarReflection(reef, haze, vec4(uv, 0., 1.), slope, facing, chop);
  }
`]

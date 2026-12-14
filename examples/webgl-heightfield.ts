import { heightfieldGlsl, heightSlopeGlsl, heightNormalGlsl } from 'slop3.js/webgl/heightfield'

export const relief = [heightfieldGlsl, heightSlopeGlsl, heightNormalGlsl, /* glsl */ `
  vec3 ridgeNormal(highp sampler2D heights, vec2 uv, float spacing) {
    return s3HeightNormal(heights, uv, vec2(textureSize(heights, 0)), spacing, 0., mat3(1.));
  }
`]

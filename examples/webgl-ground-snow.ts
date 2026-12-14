import { snowExposureGlsl, groundSnowGlsl } from 'slop3.js/webgl/ground-snow'

export const powder = [snowExposureGlsl, groundSnowGlsl, /* glsl */ `
  vec4 snowDrift(vec3 point, vec3 normal, float cover, float exposure, float footprint) {
    return s3Snow(point.xz, s3SnowSlope(normal.y) * exposure, cover, 1., footprint);
  }

  float openRoof(highp sampler2D roof, vec3 point, vec2 origin) {
    return s3SnowExposure(roof, point, origin, vec2(textureSize(roof, 0)), 1.);
  }
`]
